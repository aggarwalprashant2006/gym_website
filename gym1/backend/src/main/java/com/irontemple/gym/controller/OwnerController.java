package com.irontemple.gym.controller;

import com.irontemple.gym.config.AuthContext;
import com.irontemple.gym.model.*;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.model.Payment.Status;
import com.irontemple.gym.repository.*;
import com.irontemple.gym.service.GymStateService;
import com.irontemple.gym.service.PinHashService;
import com.irontemple.gym.service.TokenService.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/owner")
public class OwnerController {
  private final GymConfigRepository configRepo;
  private final GymUserRepository userRepo;
  private final MembershipPlanRepository planRepo;
  private final OfferRepository offerRepo;
  private final HolidayRepository holidayRepo;
  private final BatchRepository batchRepo;
  private final PaymentRepository paymentRepo;
  private final GalleryItemRepository galleryRepo;
  private final TransformationStoryRepository storyRepo;
  private final GymStateService stateService;
  private final PinHashService pinHash;

  public OwnerController(
      GymConfigRepository configRepo,
      GymUserRepository userRepo,
      MembershipPlanRepository planRepo,
      OfferRepository offerRepo,
      HolidayRepository holidayRepo,
      BatchRepository batchRepo,
      PaymentRepository paymentRepo,
      GalleryItemRepository galleryRepo,
      TransformationStoryRepository storyRepo,
      GymStateService stateService,
      PinHashService pinHash) {
    this.configRepo = configRepo;
    this.userRepo = userRepo;
    this.planRepo = planRepo;
    this.offerRepo = offerRepo;
    this.holidayRepo = holidayRepo;
    this.batchRepo = batchRepo;
    this.paymentRepo = paymentRepo;
    this.galleryRepo = galleryRepo;
    this.storyRepo = storyRepo;
    this.stateService = stateService;
    this.pinHash = pinHash;
  }

  public record EmergencyReq(boolean closed, String date, String reopen, String message) {}
  @PutMapping("/emergency")
  public GymConfig updateEmergency(HttpServletRequest req, @RequestBody EmergencyReq b) {
    AuthContext.require(req, Role.OWNER);
    GymConfig cfg = stateService.config();
    cfg.setEmergencyClosed(b.closed());
    cfg.setEmergencyDate(b.date());
    cfg.setEmergencyReopen(b.reopen());
    cfg.setEmergencyMessage(b.message());
    return configRepo.save(cfg);
  }

  public record GymInfoReq(String name, String tagline, String address, String landmark, String mapLink, String trialText, String timingsJson) {}
  @PutMapping("/gym-info")
  public GymConfig updateGymInfo(HttpServletRequest req, @RequestBody GymInfoReq b) {
    AuthContext.require(req, Role.OWNER);
    GymConfig cfg = stateService.config();
    if (b.name() != null && !b.name().isBlank()) cfg.setName(b.name().trim());
    if (b.tagline() != null) cfg.setTagline(b.tagline().trim());
    if (b.address() != null) cfg.setAddress(b.address().trim());
    if (b.landmark() != null) cfg.setLandmark(b.landmark().trim());
    if (b.mapLink() != null) cfg.setMapLink(b.mapLink().trim());
    if (b.trialText() != null) cfg.setTrialText(b.trialText().trim());
    if (b.timingsJson() != null) cfg.setTimingsJson(b.timingsJson());
    return configRepo.save(cfg);
  }

  public record OwnerProfileReq(String ownerName, String ownerPhone, String ownerWhatsapp, String ownerEmail, String ownerBio, String ownerPhoto, String storyTitle, String storyText, String newPin) {}
  @PutMapping("/profile")
  public GymConfig updateOwnerProfile(HttpServletRequest req, @RequestBody OwnerProfileReq b) {
    AuthContext.require(req, Role.OWNER);
    GymConfig cfg = stateService.config();
    cfg.setOwnerName(b.ownerName());
    cfg.setOwnerPhone(b.ownerPhone());
    cfg.setOwnerWhatsapp(b.ownerWhatsapp());
    cfg.setOwnerEmail(b.ownerEmail());
    cfg.setOwnerBio(b.ownerBio());
    if (b.ownerPhoto() != null && !b.ownerPhoto().isBlank()) cfg.setOwnerPhoto(b.ownerPhoto());
    cfg.setStoryTitle(b.storyTitle());
    cfg.setStoryText(b.storyText());
    if (b.newPin() != null && !b.newPin().isBlank()) {
      userRepo.findFirstByRole(Role.OWNER).ifPresent(owner -> {
        owner.setPinHash(pinHash.hash(b.newPin()));
        if (b.ownerName() != null && !b.ownerName().isBlank()) owner.setName(b.ownerName().trim());
        userRepo.save(owner);
      });
    }
    return configRepo.save(cfg);
  }

  public record UpiReq(String upiId, String upiName) {}
  @PutMapping("/upi")
  public GymConfig updateUpi(HttpServletRequest req, @RequestBody UpiReq b) {
    AuthContext.require(req, Role.OWNER);
    GymConfig cfg = stateService.config();
    cfg.setUpiId(b.upiId());
    cfg.setUpiName(b.upiName());
    return configRepo.save(cfg);
  }

  public record PlanInput(String name, int months, int price, String perks) {}
  public record OfferInput(String title, String detail, String code, String validTill, String color) {}
  public record HolidayInput(String date, String title) {}
  public record PlansBundleReq(List<PlanInput> plans, List<OfferInput> offers, List<HolidayInput> holidays, int referralBonusDays, String referralText) {}

  @PutMapping("/plans-bundle")
  @Transactional
  public Map<String, Object> savePlansBundle(HttpServletRequest req, @RequestBody PlansBundleReq b) {
    AuthContext.require(req, Role.OWNER);
    planRepo.deleteAll();
    if (b.plans() != null) {
      int idx = 1;
      for (PlanInput pi : b.plans()) {
        if (pi.name() == null || pi.name().isBlank()) continue;
        MembershipPlan p = new MembershipPlan();
        p.setName(pi.name().trim());
        p.setMonths(Math.max(1, pi.months()));
        p.setPrice(Math.max(0, pi.price()));
        p.setPerks(pi.perks());
        p.setSortOrder(idx++);
        planRepo.save(p);
      }
    }
    offerRepo.deleteAll();
    if (b.offers() != null) {
      for (OfferInput oi : b.offers()) {
        if (oi.title() == null || oi.title().isBlank()) continue;
        Offer o = new Offer();
        o.setTitle(oi.title().trim());
        o.setDetail(oi.detail() != null ? oi.detail().trim() : "");
        o.setCode(oi.code() != null ? oi.code().trim().toUpperCase() : "");
        o.setValidTill(oi.validTill());
        o.setColor(oi.color() != null && !oi.color().isBlank() ? oi.color() : "red");
        offerRepo.save(o);
      }
    }
    holidayRepo.deleteAll();
    if (b.holidays() != null) {
      for (HolidayInput hi : b.holidays()) {
        if (hi.date() == null || hi.date().isBlank()) continue;
        Holiday h = new Holiday();
        h.setDate(hi.date().trim());
        h.setTitle(hi.title() != null ? hi.title().trim() : "Holiday");
        holidayRepo.save(h);
      }
    }
    GymConfig cfg = stateService.config();
    cfg.setReferralBonusDays(Math.max(0, b.referralBonusDays()));
    cfg.setReferralText(b.referralText());
    configRepo.save(cfg);
    return Map.of("saved", true);
  }

  public record AddMemberReq(String name, String phone, String pin, Long batchId, String refCode, boolean paid, Integer amount, Integer months, String date, String mode) {}
  @PostMapping("/members")
  @Transactional
  public Map<String, Object> addMember(HttpServletRequest req, @RequestBody AddMemberReq b) {
    Claims c = AuthContext.require(req, Role.OWNER);
    String p10 = GymStateService.phone10(b.phone());
    boolean duplicate = userRepo.findByRoleOrderByIdDesc(Role.CLIENT).stream()
        .anyMatch(m -> GymStateService.phone10(m.getPhone()).equals(p10));
    if (duplicate) throw new ResponseStatusException(HttpStatus.CONFLICT, "A member with this mobile number already exists");

    GymUser referrer = null;
    if (b.refCode() != null && !b.refCode().isBlank()) {
      referrer = userRepo.findFirstByRefCodeIgnoreCase(b.refCode().trim())
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid referral code"));
    }

    GymUser m = new GymUser();
    m.setRole(Role.CLIENT);
    m.setName(b.name().trim());
    m.setPhone(b.phone().trim());
    m.setPinHash(pinHash.hash(b.pin()));
    m.setJoinDate(LocalDate.now().toString());
    m.setValidTill("");
    m.setLastPaid("");
    m.setReferredById(referrer != null ? referrer.getId() : null);
    m.setRefCode(GymStateService.refCodeFor(b.name(), b.phone()));
    m = userRepo.save(m);

    if (b.paid() && b.amount() != null && b.months() != null && b.date() != null) {
      stateService.recordPayment(m, b.amount(), b.months(), b.date(), b.mode() != null ? b.mode() : "offline", null, c.name());
    }
    if (b.batchId() != null) {
      final Long memberId = m.getId();
      batchRepo.findById(b.batchId()).ifPresent(batch -> {
        if (!batch.getMemberIds().contains(memberId)) {
          batch.getMemberIds().add(memberId);
          batchRepo.save(batch);
        }
      });
    }
    GymConfig cfg = stateService.config();
    int bonus = cfg.getReferralBonusDays() != null ? cfg.getReferralBonusDays() : 0;
    if (referrer != null && bonus > 0) {
      LocalDate today = LocalDate.now();
      LocalDate base = today;
      if (referrer.getValidTill() != null && !referrer.getValidTill().isBlank()) {
        LocalDate vt = LocalDate.parse(referrer.getValidTill());
        if (vt.isAfter(today)) base = vt;
      }
      referrer.setValidTill(base.plusDays(bonus).toString());
      userRepo.save(referrer);
    }
    return Map.of("member", m, "referrerName", referrer != null ? referrer.getName() : "");
  }

  @DeleteMapping("/members/{id}")
  public Map<String, Boolean> deleteMember(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    userRepo.deleteById(id);
    return Map.of("deleted", true);
  }

  public record CollectPayReq(Long memberId, int amount, int months, String date, String mode) {}
  @PostMapping("/payments/collect")
  public Payment collectPayment(HttpServletRequest req, @RequestBody CollectPayReq b) {
    Claims c = AuthContext.require(req, Role.OWNER);
    GymUser m = userRepo.findById(b.memberId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found"));
    return stateService.recordPayment(m, b.amount(), b.months(), b.date(), b.mode(), null, c.name());
  }

  @PutMapping("/payments/{id}/approve")
  @Transactional
  public Payment approvePayment(HttpServletRequest req, @PathVariable Long id) {
    Claims c = AuthContext.require(req, Role.OWNER);
    Payment p = paymentRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
    GymUser m = p.getMemberId() != null ? userRepo.findById(p.getMemberId()).orElse(null) : null;
    LocalDate date = LocalDate.parse(p.getDate());
    LocalDate start = date;
    if (m != null && m.getValidTill() != null && !m.getValidTill().isBlank()) {
      LocalDate vt = LocalDate.parse(m.getValidTill());
      if (vt.isAfter(date)) start = vt;
    }
    String validTill = start.plusMonths(Math.max(1, p.getMonths())).toString();
    p.setStatus(Status.PAID);
    p.setValidTill(validTill);
    p.setReceiptNo("GYM-" + p.getDate().replace("-", "").substring(2) + "-" +
        UUID.randomUUID().toString().substring(0, 4).toUpperCase());
    p.setApprovedBy(c.name());
    paymentRepo.save(p);

    if (m != null) {
      m.setLastPaid(p.getDate());
      m.setLastAmount(p.getAmount());
      m.setLastMode("online");
      m.setValidTill(validTill);
      userRepo.save(m);
    }
    return p;
  }

  @PutMapping("/payments/{id}/reject")
  public Payment rejectPayment(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    Payment p = paymentRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Payment not found"));
    p.setStatus(Status.REJECTED);
    return paymentRepo.save(p);
  }

  public record TrainerReq(String name, String phone, String whatsapp, String specialty, Integer experienceYears, String timing, String qualifications, String bio, String photo, String pin) {}
  @PostMapping("/trainers")
  public GymUser addTrainer(HttpServletRequest req, @RequestBody TrainerReq b) {
    AuthContext.require(req, Role.OWNER);
    if (b.pin() == null || b.pin().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "PIN is required");
    GymUser t = new GymUser();
    t.setRole(Role.TRAINER);
    applyTrainerFields(t, b);
    t.setPinHash(pinHash.hash(b.pin()));
    t.setAvailability("available");
    return userRepo.save(t);
  }

  @PutMapping("/trainers/{id}")
  public GymUser updateTrainer(HttpServletRequest req, @PathVariable Long id, @RequestBody TrainerReq b) {
    AuthContext.require(req, Role.OWNER);
    GymUser t = userRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trainer not found"));
    applyTrainerFields(t, b);
    if (b.pin() != null && !b.pin().isBlank()) t.setPinHash(pinHash.hash(b.pin()));
    return userRepo.save(t);
  }

  private void applyTrainerFields(GymUser t, TrainerReq b) {
    t.setName(b.name());
    t.setPhone(b.phone());
    t.setWhatsapp(b.whatsapp());
    t.setSpecialty(b.specialty());
    t.setExperienceYears(b.experienceYears());
    t.setTiming(b.timing());
    t.setQualifications(b.qualifications());
    t.setBio(b.bio());
    if (b.photo() != null && !b.photo().isBlank()) t.setPhoto(b.photo());
  }

  @DeleteMapping("/trainers/{id}")
  public Map<String, Boolean> deleteTrainer(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    userRepo.deleteById(id);
    return Map.of("deleted", true);
  }

  public record BatchReq(String name, String time, String days, Long trainerId, List<Long> memberIds) {}
  @PostMapping("/batches")
  public Batch addBatch(HttpServletRequest req, @RequestBody BatchReq b) {
    AuthContext.require(req, Role.OWNER);
    Batch batch = new Batch();
    batch.setName(b.name());
    batch.setTime(b.time());
    batch.setDays(b.days());
    batch.setTrainerId(b.trainerId());
    batch.setMemberIds(b.memberIds());
    return batchRepo.save(batch);
  }

  @PutMapping("/batches/{id}")
  public Batch updateBatch(HttpServletRequest req, @PathVariable Long id, @RequestBody BatchReq b) {
    AuthContext.require(req, Role.OWNER);
    Batch batch = batchRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Batch not found"));
    batch.setName(b.name());
    batch.setTime(b.time());
    batch.setDays(b.days());
    batch.setTrainerId(b.trainerId());
    batch.setMemberIds(b.memberIds());
    return batchRepo.save(batch);
  }

  @DeleteMapping("/batches/{id}")
  public Map<String, Boolean> deleteBatch(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    batchRepo.deleteById(id);
    return Map.of("deleted", true);
  }

  public record GalleryReq(String photo, String caption) {}
  @PostMapping("/gallery")
  public GalleryItem addGallery(HttpServletRequest req, @RequestBody GalleryReq b) {
    AuthContext.require(req, Role.OWNER);
    GalleryItem g = new GalleryItem();
    g.setPhoto(b.photo());
    g.setCaption(b.caption());
    return galleryRepo.save(g);
  }

  @DeleteMapping("/gallery/{id}")
  public Map<String, Boolean> deleteGallery(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    galleryRepo.deleteById(id);
    return Map.of("deleted", true);
  }

  public record StoryReq(String name, String result, Integer months, String before, String after, String text) {}
  @PostMapping("/stories")
  public TransformationStory addStory(HttpServletRequest req, @RequestBody StoryReq b) {
    AuthContext.require(req, Role.OWNER);
    TransformationStory s = new TransformationStory();
    s.setName(b.name());
    s.setResult(b.result());
    s.setMonths(b.months());
    s.setBefore(b.before());
    s.setAfter(b.after());
    s.setText(b.text());
    return storyRepo.save(s);
  }

  @DeleteMapping("/stories/{id}")
  public Map<String, Boolean> deleteStory(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER);
    storyRepo.deleteById(id);
    return Map.of("deleted", true);
  }
}
