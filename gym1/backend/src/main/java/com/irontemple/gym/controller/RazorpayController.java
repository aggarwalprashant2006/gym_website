package com.irontemple.gym.controller;

import com.irontemple.gym.config.AuthContext;
import com.irontemple.gym.model.GymConfig;
import com.irontemple.gym.model.GymUser;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.model.MembershipPlan;
import com.irontemple.gym.model.Payment;
import com.irontemple.gym.model.Payment.Status;
import com.irontemple.gym.repository.GymUserRepository;
import com.irontemple.gym.repository.MembershipPlanRepository;
import com.irontemple.gym.repository.PaymentRepository;
import com.irontemple.gym.service.GymStateService;
import com.irontemple.gym.service.RazorpayService;
import com.irontemple.gym.service.TokenService.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/public")
public class RazorpayController {
  private final RazorpayService razorpay;
  private final MembershipPlanRepository planRepo;
  private final GymUserRepository userRepo;
  private final PaymentRepository paymentRepo;
  private final GymStateService stateService;

  public RazorpayController(
      RazorpayService razorpay,
      MembershipPlanRepository planRepo,
      GymUserRepository userRepo,
      PaymentRepository paymentRepo,
      GymStateService stateService) {
    this.razorpay = razorpay;
    this.planRepo = planRepo;
    this.userRepo = userRepo;
    this.paymentRepo = paymentRepo;
    this.stateService = stateService;
  }

  public record OrderReq(Long planId, String name, String phone) {}

  @PostMapping("/razorpay/order")
  @Transactional
  public Map<String, Object> createOrder(HttpServletRequest req, @RequestBody OrderReq body) {
    GymConfig cfg = stateService.config();
    if (cfg.isMaintenanceOn()) {
      throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Online payments are paused during maintenance");
    }
    MembershipPlan plan = planRepo.findById(body.planId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Selected plan not found"));

    Claims claims = AuthContext.get(req);
    GymUser member = null;
    if (claims != null && claims.role() == Role.CLIENT) {
      member = userRepo.findById(claims.userId()).orElse(null);
    } else if (body.phone() != null && !body.phone().isBlank()) {
      String p10 = GymStateService.phone10(body.phone());
      if (!p10.isEmpty()) {
        member = userRepo.findByRoleAndPhoneSuffix(Role.CLIENT, p10).stream()
            .filter(u -> GymStateService.phone10(u.getPhone()).equals(p10))
            .findFirst()
            .orElse(null);
      }
    }

    String customerName = member != null
        ? member.getName()
        : (body.name() != null && !body.name().isBlank() ? body.name().trim() : "Guest Member");
    String customerPhone = member != null
        ? member.getPhone()
        : (body.phone() != null ? body.phone().trim() : "");

    if (customerPhone.isEmpty()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mobile number is required for checkout");
    }

    int amountInr = Math.max(1, plan.getPrice());
    int amountPaise = amountInr * 100;
    String receipt = "rcpt_" + System.currentTimeMillis();
    String orderId = razorpay.createOrder(amountPaise, receipt);

    Payment p = new Payment();
    p.setMemberId(member != null ? member.getId() : null);
    p.setMemberName(customerName);
    p.setCustomerPhone(customerPhone);
    p.setPlanName(plan.getName());
    p.setAmount(amountInr);
    p.setMonths(plan.getMonths());
    p.setDate(LocalDate.now().toString());
    p.setMode("online");
    p.setGateway("RAZORPAY");
    p.setOrderId(orderId);
    p.setStatus(Status.PENDING);
    p = paymentRepo.save(p);

    Map<String, Object> out = new LinkedHashMap<>();
    out.put("mode", razorpay.isLiveConfigured() ? "live" : "sandbox");
    out.put("keyId", razorpay.publicKeyId());
    out.put("orderId", orderId);
    out.put("amountPaise", amountPaise);
    out.put("amountInr", amountInr);
    out.put("currency", "INR");
    out.put("planName", plan.getName());
    out.put("months", plan.getMonths());
    out.put("gymName", cfg.getName());
    out.put("customerName", customerName);
    out.put("customerPhone", customerPhone);
    out.put("paymentRecordId", p.getId());
    if (!razorpay.isLiveConfigured()) {
      String sandboxPayId = "pay_test_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
      out.put("sandboxPaymentId", sandboxPayId);
      out.put("sandboxSignature", razorpay.signOrderPayment(orderId, sandboxPayId));
    }
    return out;
  }

  public record VerifyReq(String orderId, String paymentId, String signature) {}

  @PostMapping("/razorpay/verify")
  @Transactional
  public Payment verifyOrder(@RequestBody VerifyReq body) {
    Payment p = paymentRepo.findByOrderId(body.orderId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

    if (!razorpay.verifySignature(body.orderId(), body.paymentId(), body.signature())) {
      p.setStatus(Status.FAILED);
      paymentRepo.save(p);
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Payment signature verification failed");
    }

    LocalDate today = LocalDate.now();
    LocalDate start = today;
    GymUser member = p.getMemberId() != null ? userRepo.findById(p.getMemberId()).orElse(null) : null;
    if (member != null && member.getValidTill() != null && !member.getValidTill().isBlank()) {
      LocalDate existing = LocalDate.parse(member.getValidTill());
      if (existing.isAfter(today)) start = existing;
    }
    String validTill = start.plusMonths(Math.max(1, p.getMonths())).toString();
    String receiptNo = "RZP-" + p.getDate().replace("-", "").substring(2) + "-" +
        UUID.randomUUID().toString().substring(0, 4).toUpperCase();

    p.setStatus(Status.PAID);
    p.setGatewayPaymentId(body.paymentId());
    p.setValidTill(validTill);
    p.setReceiptNo(receiptNo);
    p.setApprovedBy("Razorpay");
    Payment saved = paymentRepo.save(p);

    if (member != null) {
      member.setLastPaid(p.getDate());
      member.setLastAmount(p.getAmount());
      member.setLastMode("online");
      member.setValidTill(validTill);
      userRepo.save(member);
    }
    return saved;
  }

  public record FailReq(String orderId, String reason) {}

  @PostMapping("/razorpay/fail")
  @Transactional
  public Payment failOrder(@RequestBody FailReq body) {
    Payment p = paymentRepo.findByOrderId(body.orderId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    if (p.getStatus() == Status.PENDING) {
      p.setStatus(Status.FAILED);
      if (body.reason() != null && !body.reason().isBlank()) {
        p.setApprovedBy("Failed: " + body.reason().substring(0, Math.min(60, body.reason().length())));
      }
      return paymentRepo.save(p);
    }
    return p;
  }

  public record ManualUpiReq(Long planId, String name, String phone, String utr) {}

  @PostMapping("/payments/manual-upi")
  @Transactional
  public Payment manualUpi(HttpServletRequest req, @RequestBody ManualUpiReq body) {
    if (body.utr() == null || body.utr().trim().length() < 6) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid UTR reference number is required");
    }
    String utr = body.utr().trim();
    if (paymentRepo.existsByUtr(utr)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "This UTR has already been submitted");
    }
    MembershipPlan plan = planRepo.findById(body.planId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Plan not found"));

    Claims claims = AuthContext.get(req);
    GymUser member = null;
    if (claims != null && claims.role() == Role.CLIENT) {
      member = userRepo.findById(claims.userId()).orElse(null);
    }
    String customerName = member != null ? member.getName() : (body.name() != null && !body.name().isBlank() ? body.name().trim() : "Guest Member");
    String customerPhone = member != null ? member.getPhone() : (body.phone() != null ? body.phone().trim() : "");

    Payment p = new Payment();
    p.setMemberId(member != null ? member.getId() : null);
    p.setMemberName(customerName);
    p.setCustomerPhone(customerPhone);
    p.setPlanName(plan.getName());
    p.setAmount(plan.getPrice());
    p.setMonths(plan.getMonths());
    p.setDate(LocalDate.now().toString());
    p.setMode("online");
    p.setGateway("UPI");
    p.setUtr(utr);
    p.setStatus(Status.PENDING);
    return paymentRepo.save(p);
  }
}
