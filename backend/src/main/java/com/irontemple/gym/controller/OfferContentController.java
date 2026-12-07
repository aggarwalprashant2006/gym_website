package com.irontemple.gym.controller;

import com.irontemple.gym.config.AuthContext;
import com.irontemple.gym.model.GymConfig;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.model.Offer;
import com.irontemple.gym.repository.GymConfigRepository;
import com.irontemple.gym.repository.OfferRepository;
import com.irontemple.gym.service.GymStateService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class OfferContentController {
  private final OfferRepository offerRepo;
  private final GymConfigRepository configRepo;
  private final GymStateService stateService;

  public OfferContentController(OfferRepository offerRepo, GymConfigRepository configRepo, GymStateService stateService) {
    this.offerRepo = offerRepo;
    this.configRepo = configRepo;
    this.stateService = stateService;
  }

  public record OfferReq(String title, String detail, String code, String validTill, String color) {}

  @PostMapping("/offers")
  public Offer createOffer(HttpServletRequest req, @RequestBody OfferReq body) {
    AuthContext.require(req, Role.OWNER, Role.TRAINER);
    if (body.title() == null || body.title().isBlank()) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Offer title is required");
    }
    Offer o = new Offer();
    o.setTitle(body.title().trim());
    o.setDetail(body.detail() != null ? body.detail().trim() : "");
    o.setCode(body.code() != null ? body.code().trim().toUpperCase() : "");
    o.setValidTill(body.validTill() != null ? body.validTill().trim() : "");
    o.setColor(body.color() != null && !body.color().isBlank() ? body.color().trim() : "red");
    return offerRepo.save(o);
  }

  @PutMapping("/offers/{id}")
  public Offer updateOffer(HttpServletRequest req, @PathVariable Long id, @RequestBody OfferReq body) {
    AuthContext.require(req, Role.OWNER, Role.TRAINER);
    Offer o = offerRepo.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offer not found"));
    if (body.title() != null && !body.title().isBlank()) o.setTitle(body.title().trim());
    if (body.detail() != null) o.setDetail(body.detail().trim());
    if (body.code() != null) o.setCode(body.code().trim().toUpperCase());
    if (body.validTill() != null) o.setValidTill(body.validTill().trim());
    if (body.color() != null && !body.color().isBlank()) o.setColor(body.color().trim());
    return offerRepo.save(o);
  }

  @DeleteMapping("/offers/{id}")
  public Map<String, Boolean> deleteOffer(HttpServletRequest req, @PathVariable Long id) {
    AuthContext.require(req, Role.OWNER, Role.TRAINER);
    offerRepo.deleteById(id);
    return Map.of("deleted", true);
  }

  public record FeaturedContentReq(
      boolean announcementActive,
      String announcementTitle,
      String announcementText,
      String heroTitle,
      String heroLine,
      String trialText,
      String tagline) {}

  @PutMapping("/content/featured")
  public GymConfig updateFeaturedContent(HttpServletRequest req, @RequestBody FeaturedContentReq body) {
    AuthContext.require(req, Role.OWNER, Role.TRAINER);
    GymConfig cfg = stateService.config();
    cfg.setAnnouncementActive(body.announcementActive());
    cfg.setAnnouncementTitle(body.announcementTitle());
    cfg.setAnnouncementText(body.announcementText());
    if (body.heroTitle() != null && !body.heroTitle().isBlank()) cfg.setHeroTitle(body.heroTitle().trim());
    if (body.heroLine() != null && !body.heroLine().isBlank()) cfg.setHeroLine(body.heroLine().trim());
    if (body.trialText() != null) cfg.setTrialText(body.trialText().trim());
    if (body.tagline() != null && !body.tagline().isBlank()) cfg.setTagline(body.tagline().trim());
    return configRepo.save(cfg);
  }
}
