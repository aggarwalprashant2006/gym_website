package com.irontemple.gym.config;

import com.irontemple.gym.model.*;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.repository.*;
import com.irontemple.gym.service.PinHashService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {
  private final GymConfigRepository configRepo;
  private final GymUserRepository userRepo;
  private final MembershipPlanRepository planRepo;
  private final OfferRepository offerRepo;
  private final PinHashService pinHash;
  private final com.irontemple.gym.service.GymStateService stateService;

  public DataInitializer(
      GymConfigRepository configRepo,
      GymUserRepository userRepo,
      MembershipPlanRepository planRepo,
      OfferRepository offerRepo,
      PinHashService pinHash,
      com.irontemple.gym.service.GymStateService stateService) {
    this.configRepo = configRepo;
    this.userRepo = userRepo;
    this.planRepo = planRepo;
    this.offerRepo = offerRepo;
    this.pinHash = pinHash;
    this.stateService = stateService;
  }

  @Override
  public void run(String... args) {
    stateService.config();
    if (userRepo.countByRole(Role.OWNER) == 0) {
      GymUser owner = new GymUser();
      owner.setRole(Role.OWNER);
      owner.setName("Arjun Mehta");
      owner.setPhone("9876543210");
      owner.setPinHash(pinHash.hash("1234"));
      userRepo.save(owner);
    }
    if (userRepo.countByRole(Role.ADMIN) == 0) {
      GymUser admin = new GymUser();
      admin.setRole(Role.ADMIN);
      admin.setName("System Admin");
      admin.setPhone("9876543210");
      admin.setPinHash(pinHash.hash("0000"));
      userRepo.save(admin);
    }
    if (userRepo.countByRole(Role.TRAINER) == 0) {
      GymUser trainer = new GymUser();
      trainer.setRole(Role.TRAINER);
      trainer.setName("Rahul Verma - Head Coach");
      trainer.setPhone("9876543211");
      trainer.setWhatsapp("9876543211");
      trainer.setSpecialty("Strength & Conditioning");
      trainer.setExperienceYears(6);
      trainer.setTiming("6–11 AM, 5–9 PM");
      trainer.setAvailability("available");
      trainer.setQualifications("ACE Certified Personal Trainer, Strength Coach");
      trainer.setBio("Head strength coach guiding structured progressive overload, mobility, and competition prep.");
      trainer.setPinHash(pinHash.hash("5678"));
      userRepo.save(trainer);
    }
    if (userRepo.countByRole(Role.CLIENT) == 0) {
      GymUser client = new GymUser();
      client.setRole(Role.CLIENT);
      client.setName("Karan Patel");
      client.setPhone("9876543210");
      client.setRefCode("KARA3210");
      client.setJoinDate(LocalDate.now().toString());
      client.setValidTill(LocalDate.now().plusDays(30).toString());
      client.setPinHash(pinHash.hash("0000"));
      userRepo.save(client);
    }
    if (planRepo.count() == 0) {
      planRepo.saveAll(List.of(
          plan("1 Month", 1, 800, "Gym floor, Cardio", 1),
          plan("3 Months", 3, 2100, "Gym floor, Cardio, Diet plan", 2),
          plan("6 Months", 6, 4000, "Full access, 1 PT session", 3),
          plan("12 Months", 12, 7500, "Full access, 4 PT sessions, Locker", 4)
      ));
    }
    if (offerRepo.count() == 0) {
      Offer o = new Offer();
      o.setTitle("New Member Welcome");
      o.setDetail("Join a 3-month plan and get 1 complimentary personal training session.");
      o.setCode("START3");
      o.setValidTill("");
      o.setColor("red");
      offerRepo.save(o);
    }
  }

  private MembershipPlan plan(String name, int months, int price, String perks, int order) {
    MembershipPlan p = new MembershipPlan();
    p.setName(name);
    p.setMonths(months);
    p.setPrice(price);
    p.setPerks(perks);
    p.setSortOrder(order);
    return p;
  }
}
