package com.irontemple.gym.config;

import com.irontemple.gym.service.TokenService;
import com.irontemple.gym.service.TokenService.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AuthInterceptor implements HandlerInterceptor {
  private final TokenService tokenService;

  public AuthInterceptor(TokenService tokenService) {
    this.tokenService = tokenService;
  }

  @Override
  public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws Exception {
    if ("OPTIONS".equalsIgnoreCase(req.getMethod())) return true;
    String auth = req.getHeader("Authorization");
    if (auth != null && auth.startsWith("Bearer ")) {
      Claims c = tokenService.verify(auth.substring(7).trim());
      if (c != null) req.setAttribute(AuthContext.ATTR, c);
    }
    String path = req.getRequestURI();
    if (path.startsWith("/api/") && !path.startsWith("/api/public/") && !path.equals("/api/auth/login")) {
      if (AuthContext.get(req) == null) {
        res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        res.setContentType("application/json");
        res.getWriter().write("{\"error\":\"Authentication required\"}");
        return false;
      }
    }
    return true;
  }
}
