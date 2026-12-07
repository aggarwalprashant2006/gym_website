package com.irontemple.gym.controller;

import com.irontemple.gym.config.AuthContext;
import com.irontemple.gym.service.GymStateService;
import com.irontemple.gym.service.TokenService.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
  private final GymStateService stateService;

  public DashboardController(GymStateService stateService) {
    this.stateService = stateService;
  }

  @GetMapping("/state")
  public Map<String, Object> state(HttpServletRequest req) {
    Claims c = AuthContext.require(req);
    return stateService.dashboardState(c.role(), c.userId());
  }
}
