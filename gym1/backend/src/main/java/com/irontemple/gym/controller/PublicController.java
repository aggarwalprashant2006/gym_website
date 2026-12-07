package com.irontemple.gym.controller;

import com.irontemple.gym.model.Lead;
import com.irontemple.gym.model.Lead.Type;
import com.irontemple.gym.repository.LeadRepository;
import com.irontemple.gym.service.GymStateService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class PublicController {
  private final GymStateService stateService;
  private final LeadRepository leadRepo;

  public PublicController(GymStateService stateService, LeadRepository leadRepo) {
    this.stateService = stateService;
    this.leadRepo = leadRepo;
  }

  @GetMapping("/health")
  public Map<String, String> health() {
    return Map.of("status", "ok", "service", "gym-manager-api", "database", "sql");
  }

  @GetMapping("/api/public/bootstrap")
  public Map<String, Object> bootstrap() {
    return stateService.publicBootstrap();
  }

  public record LeadReq(String type, String name, String phone, String date, String slot, String goal, String plan, String ref, String msg) {}

  @PostMapping("/api/public/leads")
  public Lead submitLead(@RequestBody LeadReq req) {
    Lead l = new Lead();
    l.setType("CONTACT".equalsIgnoreCase(req.type()) ? Type.CONTACT : Type.TRIAL);
    l.setName(req.name());
    l.setPhone(req.phone());
    l.setDate(req.date());
    l.setSlot(req.slot());
    l.setGoal(req.goal());
    l.setPlan(req.plan());
    l.setRef(req.ref());
    l.setMsg(req.msg());
    return leadRepo.save(l);
  }
}
