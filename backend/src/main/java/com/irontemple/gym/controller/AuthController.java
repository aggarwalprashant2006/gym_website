package com.irontemple.gym.controller;

import com.irontemple.gym.config.AuthContext;
import com.irontemple.gym.model.GymUser;
import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.repository.GymUserRepository;
import com.irontemple.gym.service.GymStateService;
import com.irontemple.gym.service.PinHashService;
import com.irontemple.gym.service.TokenService;
import com.irontemple.gym.service.TokenService.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final GymUserRepository userRepo;
  private final PinHashService pinHash;
  private final TokenService tokens;

  public AuthController(GymUserRepository userRepo, PinHashService pinHash, TokenService tokens) {
    this.userRepo = userRepo;
    this.pinHash = pinHash;
    this.tokens = tokens;
  }

  public record LoginReq(String role, String phone, String pin) {}

  @PostMapping("/login")
  public Map<String, Object> login(@RequestBody LoginReq req) {
    if (req == null || req.role() == null || req.pin() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role and PIN are required");
    }
    Role role;
    try {
      role = Role.valueOf(req.role().trim().toUpperCase());
    } catch (IllegalArgumentException e) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role");
    }

    GymUser user;
    if (role == Role.OWNER || role == Role.ADMIN) {
      user = userRepo.findFirstByRole(role)
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account not configured"));
      if (!pinHash.matches(req.pin(), user.getPinHash())) {
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect PIN");
      }
    } else {
      String p10 = GymStateService.phone10(req.phone());
      if (p10.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mobile number is required");
      List<GymUser> candidates = userRepo.findByRoleAndPhoneSuffix(role, p10);
      user = candidates.stream()
          .filter(u -> GymStateService.phone10(u.getPhone()).equals(p10) && pinHash.matches(req.pin(), u.getPinHash()))
          .findFirst()
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Incorrect mobile number or PIN"));
    }

    String token = tokens.issue(user.getId(), user.getRole(), user.getName());
    return Map.of("token", token, "user", user);
  }

  @GetMapping("/me")
  public Map<String, Object> me(HttpServletRequest req) {
    Claims c = AuthContext.require(req);
    GymUser user = userRepo.findById(c.userId())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Session invalid"));
    return Map.of("user", user);
  }
}
