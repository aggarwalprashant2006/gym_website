package com.irontemple.gym.service;

import com.irontemple.gym.model.GymUser.Role;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;

@Service
public class TokenService {
  private final byte[] secretKey;
  private static final long TTL_SECONDS = 7L * 24 * 3600;

  public TokenService(@Value("${app.auth.secret}") String secret) {
    this.secretKey = secret.getBytes(StandardCharsets.UTF_8);
  }

  public record Claims(Long userId, Role role, String name, long exp) {}

  public String issue(Long userId, Role role, String name) {
    long exp = Instant.now().getEpochSecond() + TTL_SECONDS;
    String safeName = Base64.getUrlEncoder().withoutPadding()
        .encodeToString((name == null ? "" : name).getBytes(StandardCharsets.UTF_8));
    String payload = userId + "|" + role.name() + "|" + safeName + "|" + exp;
    String encoded = Base64.getUrlEncoder().withoutPadding()
        .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
    return encoded + "." + sign(encoded);
  }

  public Claims verify(String token) {
    if (token == null || !token.contains(".")) return null;
    String[] parts = token.split("\\.", 2);
    String expected = sign(parts[0]);
    if (!MessageDigest.isEqual(
        expected.getBytes(StandardCharsets.UTF_8),
        parts[1].getBytes(StandardCharsets.UTF_8))) {
      return null;
    }
    try {
      String payload = new String(Base64.getUrlDecoder().decode(parts[0]), StandardCharsets.UTF_8);
      String[] fields = payload.split("\\|", 4);
      long userId = Long.parseLong(fields[0]);
      Role role = Role.valueOf(fields[1]);
      String name = new String(Base64.getUrlDecoder().decode(fields[2]), StandardCharsets.UTF_8);
      long exp = Long.parseLong(fields[3]);
      if (Instant.now().getEpochSecond() > exp) return null;
      return new Claims(userId, role, name, exp);
    } catch (Exception e) {
      return null;
    }
  }

  private String sign(String data) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secretKey, "HmacSHA256"));
      byte[] raw = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
      return Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
    } catch (Exception e) {
      throw new IllegalStateException("HMAC failure", e);
    }
  }
}
