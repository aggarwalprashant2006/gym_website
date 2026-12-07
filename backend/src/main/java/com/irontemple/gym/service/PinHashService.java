package com.irontemple.gym.service;

import org.springframework.stereotype.Service;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Service
public class PinHashService {
  public String hash(String pin) {
    try {
      MessageDigest md = MessageDigest.getInstance("SHA-256");
      byte[] bytes = md.digest(("gym-v1:" + pin).getBytes(StandardCharsets.UTF_8));
      StringBuilder sb = new StringBuilder(bytes.length * 2);
      for (byte b : bytes) sb.append(String.format("%02x", b));
      return sb.toString();
    } catch (Exception e) {
      throw new IllegalStateException("SHA-256 unavailable", e);
    }
  }

  public boolean matches(String rawPin, String expectedHash) {
    if (rawPin == null || expectedHash == null) return false;
    return hash(rawPin.trim()).equalsIgnoreCase(expectedHash);
  }
}
