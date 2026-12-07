package com.irontemple.gym.controller;

import com.irontemple.gym.config.AuthContext;
import com.irontemple.gym.model.*;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.model.Lead.Status;
import com.irontemple.gym.repository.*;
import com.irontemple.gym.service.TokenService.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OperationsController {
  private final GymUserRepository userRepo;
  private final MemberMessageRepository msgRepo;
  private final LeadRepository leadRepo;
  private final PaymentRepository paymentRepo;
  private final MembershipPlanRepository planRepo;

  public OperationsController(
      GymUserRepository userRepo,
      MemberMessageRepository msgRepo,
      LeadRepository leadRepo,
      PaymentRepository paymentRepo,
      MembershipPlanRepository planRepo) {
    this.userRepo = userRepo;
    this.msgRepo = msgRepo;
    this.leadRepo = leadRepo;
    this.paymentRepo = paymentRepo;
    this.planRepo = planRepo;
  }

  public record AvailabilityReq(String availability, String timing, String availNote) {}
  @PutMapping("/trainer/availability")
  public GymUser updateAvailability(HttpServletRequest req, @RequestBody AvailabilityReq b) {
    Claims c = AuthContext.require(req, Role.TRAINER);
    GymUser t = userRepo.findById(c.userId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trainer not found"));
    t.setAvailability(b.availability());
    t.setTiming(b.timing());
    t.setAvailNote(b.availNote());
    return userRepo.save(t);
  }

  public record MessageReq(Long trainerId, String topic, String text) {}
  @PostMapping("/messages")
  public MemberMessage sendMessage(HttpServletRequest req, @RequestBody MessageReq b) {
    Claims c = AuthContext.require(req, Role.CLIENT);
    GymUser m = userRepo.findById(c.userId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found"));
    MemberMessage msg = new MemberMessage();
    msg.setMemberId(m.getId());
    msg.setMemberName(m.getName());
    msg.setMemberPhone(m.getPhone());
    msg.setTrainerId(b.trainerId());
    msg.setTopic(b.topic());
    msg.setText(b.text());
    return msgRepo.save(msg);
  }

  public record ReplyReq(String reply) {}
  @PutMapping("/messages/{id}/reply")
  public MemberMessage replyMessage(HttpServletRequest req, @PathVariable Long id, @RequestBody ReplyReq b) {
    Claims c = AuthContext.require(req, Role.TRAINER, Role.OWNER);
    MemberMessage msg = msgRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found"));
    msg.setReply(b.reply());
    msg.setRepliedBy(c.name());
    return msgRepo.save(msg);
  }

  @PutMapping("/messages/{id}/resolve")
  public MemberMessage resolveMessage(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.TRAINER, Role.OWNER);
    MemberMessage msg = msgRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Message not found"));
    msg.setStatus(MemberMessage.Status.DONE);
    return msgRepo.save(msg);
  }

  @PutMapping("/leads/{id}/done")
  public Lead markLeadDone(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    Lead l = leadRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lead not found"));
    l.setStatus(Status.DONE);
    return leadRepo.save(l);
  }

  @DeleteMapping("/leads/{id}")
  public Map<String, Boolean> deleteLead(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    leadRepo.deleteById(id);
    return Map.of("deleted", true);
  }

  public record ClientUpiReq(Long planId, String utr) {}
  @PostMapping("/client/payments/upi")
  public Payment submitUpiPayment(HttpServletRequest req, @RequestBody ClientUpiReq b) {
    Claims c = AuthContext.require(req, Role.CLIENT);
    if (b.utr() == null || b.utr().trim().length() < 6) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid UTR reference number is required");
    }
    String utr = b.utr().trim();
    if (paymentRepo.existsByUtr(utr)) {
      throw new ResponseStatusException(HttpStatus.CONFLICT, "This UTR has already been submitted");
    }
    GymUser m = userRepo.findById(c.userId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found"));
    MembershipPlan plan = planRepo.findById(b.planId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Plan not found"));

    Payment p = new Payment();
    p.setMemberId(m.getId());
    p.setMemberName(m.getName());
    p.setCustomerPhone(m.getPhone());
    p.setPlanName(plan.getName());
    p.setAmount(plan.getPrice());
    p.setMonths(plan.getMonths());
    p.setDate(LocalDate.now().toString());
    p.setMode("online");
    p.setGateway("UPI");
    p.setUtr(utr);
    p.setStatus(Payment.Status.PENDING);
    return paymentRepo.save(p);
  }
}
