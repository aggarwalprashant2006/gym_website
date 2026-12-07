package com.irontemple.gym.config;

import com.irontemple.gym.model.GymUser.Role;
import com.irontemple.gym.service.TokenService.Claims;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;

public final class AuthContext {
  public static final String ATTR = "GYM_AUTH_CLAIMS";

  private AuthContext() {}

  public static Claims get(HttpServletRequest req) {
    return (Claims) req.getAttribute(ATTR);
  }

  public static Claims require(HttpServletRequest req, Role... allowed) {
    Claims c = get(req);
    if (c == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
    if (allowed != null && allowed.length > 0 && Arrays.stream(allowed).noneMatch(r -> r == c.role())) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Insufficient permissions");
    }
    return c;
  }
}
