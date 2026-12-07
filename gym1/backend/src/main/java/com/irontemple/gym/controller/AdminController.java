package com.irontemple.gym.controller;

import com.irontemple.gym.config.AuthContext;
import com.irontemple.gym.model.GymConfig;
import com.irontemple.gym.model.GymUser;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.model.Lead;
import com.irontemple.gym.model.MemberMessage;
import com.irontemple.gym.model.Payment;
import com.irontemple.gym.repository.*;
import com.irontemple.gym.service.GymStateService;
import com.irontemple.gym.service.PinHashService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
  private final GymConfigRepository configRepo;
  private final GymUserRepository userRepo;
  private final MemberMessageRepository msgRepo;
  private final LeadRepository leadRepo;
  private final PaymentRepository paymentRepo;
  private final GymStateService stateService;
  private final PinHashService pinHash;

  public AdminController(
      GymConfigRepository configRepo,
      GymUserRepository userRepo,
      MemberMessageRepository msgRepo,
      LeadRepository leadRepo,
      PaymentRepository paymentRepo,
      GymStateService stateService,
      PinHashService pinHash) {
    this.configRepo = configRepo;
    this.userRepo = userRepo;
    this.msgRepo = msgRepo;
    this.leadRepo = leadRepo;
    this.paymentRepo = paymentRepo;
    this.stateService = stateService;
    this.pinHash = pinHash;
  }

  public record SystemReq(boolean maintenanceOn, String maintenanceMessage, String accentColor, String featuresJson) {}
  @PutMapping("/system")
  public GymConfig updateSystem(HttpServletRequest req, @RequestBody SystemReq b) {
    AuthContext.require(req, Role.ADMIN);
    GymConfig cfg = stateService.config();
    cfg.setMaintenanceOn(b.maintenanceOn());
    cfg.setMaintenanceMessage(b.maintenanceMessage());
    if (b.accentColor() != null && !b.accentColor().isBlank()) cfg.setAccentColor(b.accentColor());
    if (b.featuresJson() != null && !b.featuresJson().isBlank()) cfg.setFeaturesJson(b.featuresJson());
    return configRepo.save(cfg);
  }

  public record PinsReq(String ownerPin, String adminPin, String clientPhone, String clientPin) {}
  @PutMapping("/pins")
  public Map<String, Object> resetPins(HttpServletRequest req, @RequestBody PinsReq b) {
    AuthContext.require(req, Role.ADMIN);
    int updated = 0;
    if (b.ownerPin() != null && !b.ownerPin().isBlank()) {
      GymUser owner = userRepo.findFirstByRole(Role.OWNER)
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Owner account missing"));
      owner.setPinHash(pinHash.hash(b.ownerPin()));
      userRepo.save(owner);
      updated++;
    }
    if (b.adminPin() != null && !b.adminPin().isBlank()) {
      GymUser admin = userRepo.findFirstByRole(Role.ADMIN)
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin account missing"));
      admin.setPinHash(pinHash.hash(b.adminPin()));
      userRepo.save(admin);
      updated++;
    }
    if (b.clientPhone() != null && !b.clientPhone().isBlank() && b.clientPin() != null && !b.clientPin().isBlank()) {
      String p10 = GymStateService.phone10(b.clientPhone());
      GymUser client = userRepo.findByRoleAndPhoneSuffix(Role.CLIENT, p10).stream()
          .filter(m -> GymStateService.phone10(m.getPhone()).equals(p10))
          .findFirst()
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Client with that mobile number not found"));
      client.setPinHash(pinHash.hash(b.clientPin()));
      userRepo.save(client);
      updated++;
    }
    return Map.of("updated", updated);
  }

  @GetMapping("/backup")
  public Map<String, Object> backup(HttpServletRequest req) {
    AuthContext.require(req, Role.ADMIN);
    Map<String, Object> out = new LinkedHashMap<>(stateService.dashboardState(Role.OWNER, 0L));
    out.put("exportedAt", Instant.now().toString());
    return out;
  }

  @DeleteMapping("/cleanup/{kind}")
  @Transactional
  public Map<String, Boolean> cleanup(HttpServletRequest req, @PathVariable String kind) {
    AuthContext.require(req, Role.ADMIN);
    switch (kind) {
      case "messages" -> msgRepo.deleteByStatus(MemberMessage.Status.DONE);
      case "leads" -> leadRepo.deleteByStatus(Lead.Status.DONE);
      case "payments" -> paymentRepo.deleteByStatus(Payment.Status.REJECTED);
      default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown cleanup target");
    }
    return Map.of("cleaned", true);
  }
}
