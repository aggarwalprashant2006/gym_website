package com.irontemple.gym.service;

import com.irontemple.gym.model.*;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.model.Payment.Status;
import com.irontemple.gym.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class GymStateService {
  private final GymConfigRepository configRepo;
  private final GymUserRepository userRepo;
  private final MembershipPlanRepository planRepo;
  private final OfferRepository offerRepo;
  private final HolidayRepository holidayRepo;
  private final BatchRepository batchRepo;
  private final PaymentRepository paymentRepo;
  private final MemberMessageRepository msgRepo;
  private final LeadRepository leadRepo;
  private final GalleryItemRepository galleryRepo;
  private final TransformationStoryRepository storyRepo;

  public GymStateService(
      GymConfigRepository configRepo,
      GymUserRepository userRepo,
      MembershipPlanRepository planRepo,
      OfferRepository offerRepo,
      HolidayRepository holidayRepo,
      BatchRepository batchRepo,
      PaymentRepository paymentRepo,
      MemberMessageRepository msgRepo,
      LeadRepository leadRepo,
      GalleryItemRepository galleryRepo,
      TransformationStoryRepository storyRepo) {
    this.configRepo = configRepo;
    this.userRepo = userRepo;
    this.planRepo = planRepo;
    this.offerRepo = offerRepo;
    this.holidayRepo = holidayRepo;
    this.batchRepo = batchRepo;
    this.paymentRepo = paymentRepo;
    this.msgRepo = msgRepo;
    this.leadRepo = leadRepo;
    this.galleryRepo = galleryRepo;
    this.storyRepo = storyRepo;
  }

  public synchronized GymConfig config() {
    return configRepo.findById(1L).orElseGet(() -> {
      try {
        return configRepo.save(new GymConfig());
      } catch (Exception ignored) {
        return configRepo.findById(1L).orElseThrow();
      }
    });
  }

  public Map<String, Object> publicBootstrap() {
    Map<String, Object> out = new LinkedHashMap<>();
    out.put("config", config());
    out.put("plans", planRepo.findAllByOrderBySortOrderAscIdAsc());
    out.put("offers", offerRepo.findAllByOrderByIdDesc());
    out.put("holidays", holidayRepo.findAllByOrderByDateAsc());
    out.put("trainers", userRepo.findByRoleOrderByIdDesc(Role.TRAINER));
    out.put("gallery", galleryRepo.findAllByOrderByCreatedAtDesc());
    out.put("stories", storyRepo.findAllByOrderByCreatedAtDesc());
    out.put("memberCount", userRepo.countByRole(Role.CLIENT));
    return out;
  }

  public Map<String, Object> dashboardState(Role role, Long userId) {
    Map<String, Object> out = new LinkedHashMap<>(publicBootstrap());
    if (role == Role.OWNER) {
      out.put("members", userRepo.findByRoleOrderByIdDesc(Role.CLIENT));
      out.put("batches", batchRepo.findAllByOrderByIdDesc());
      out.put("payments", paymentRepo.findAllByOrderByCreatedAtDesc());
      out.put("messages", msgRepo.findAllByOrderByCreatedAtDesc());
      out.put("leads", leadRepo.findAllByOrderByCreatedAtDesc());
    } else if (role == Role.TRAINER) {
      out.put("members", userRepo.findByRoleOrderByIdDesc(Role.CLIENT));
      out.put("batches", batchRepo.findAllByOrderByIdDesc());
      List<MemberMessage> all = msgRepo.findAllByOrderByCreatedAtDesc();
      out.put("messages", all.stream()
          .filter(m -> m.getTrainerId() == null || Objects.equals(m.getTrainerId(), userId))
          .toList());
    } else if (role == Role.CLIENT) {
      List<GymUser> allClients = userRepo.findByRoleOrderByIdDesc(Role.CLIENT);
      out.put("members", allClients.stream()
          .filter(m -> Objects.equals(m.getId(), userId) || Objects.equals(m.getReferredById(), userId))
          .toList());
      out.put("batches", batchRepo.findAllByOrderByIdDesc());
      out.put("payments", paymentRepo.findByMemberIdOrderByCreatedAtDesc(userId));
      out.put("messages", msgRepo.findByMemberIdOrderByCreatedAtDesc(userId));
    } else if (role == Role.ADMIN) {
      out.put("counts", Map.of(
          "trainers", userRepo.countByRole(Role.TRAINER),
          "members", userRepo.countByRole(Role.CLIENT),
          "payments", paymentRepo.count(),
          "messages", msgRepo.count(),
          "leads", leadRepo.count(),
          "gallery", galleryRepo.count(),
          "stories", storyRepo.count(),
          "batches", batchRepo.count()
      ));
      out.put("messages", msgRepo.findAllByOrderByCreatedAtDesc());
      out.put("leads", leadRepo.findAllByOrderByCreatedAtDesc());
      out.put("payments", paymentRepo.findAllByOrderByCreatedAtDesc());
    }
    return out;
  }

  public static String phone10(String raw) {
    String digits = raw == null ? "" : raw.replaceAll("\\D", "");
    return digits.length() > 10 ? digits.substring(digits.length() - 10) : digits;
  }

  public static String refCodeFor(String name, String phone) {
    String letters = (name == null ? "" : name).replaceAll("[^A-Za-z]", "").toUpperCase();
    String prefix = letters.length() >= 4 ? letters.substring(0, 4) : (letters.isEmpty() ? "FIT" : letters);
    String p10 = phone10(phone);
    String suffix = p10.length() >= 4 ? p10.substring(p10.length() - 4) : p10;
    return prefix + suffix;
  }

  @Transactional
  public Payment recordPayment(GymUser member, int amount, int months, String payDate, String mode, String utr, String byName) {
    LocalDate date = LocalDate.parse(payDate);
    LocalDate start = date;
    if (member.getValidTill() != null && !member.getValidTill().isBlank()) {
      LocalDate existing = LocalDate.parse(member.getValidTill());
      if (existing.isAfter(date)) start = existing;
    }
    String validTill = start.plusMonths(Math.max(1, months)).toString();
    String receiptNo = "GYM-" + payDate.replace("-", "").substring(2) + "-" +
        UUID.randomUUID().toString().substring(0, 4).toUpperCase();

    Payment p = new Payment();
    p.setMemberId(member.getId());
    p.setMemberName(member.getName());
    p.setCustomerPhone(member.getPhone());
    p.setPlanName(months + (months > 1 ? " Months" : " Month"));
    p.setAmount(amount);
    p.setMonths(months);
    p.setDate(payDate);
    p.setMode(mode);
    p.setGateway("online".equalsIgnoreCase(mode) ? "UPI" : "CASH");
    p.setUtr(utr);
    p.setStatus(Status.PAID);
    p.setValidTill(validTill);
    p.setReceiptNo(receiptNo);
    p.setApprovedBy(byName);
    Payment saved = paymentRepo.save(p);

    member.setLastPaid(payDate);
    member.setLastAmount(amount);
    member.setLastMode(mode);
    member.setValidTill(validTill);
    userRepo.save(member);
    return saved;
  }
}
