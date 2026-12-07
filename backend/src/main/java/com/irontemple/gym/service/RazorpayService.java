package com.irontemple.gym.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;

@Service
public class RazorpayService {
  private final String keyId;
  private final String keySecret;
  private final String fallbackSecret;
  private final ObjectMapper mapper = new ObjectMapper();
  private final HttpClient http = HttpClient.newHttpClient();

  public RazorpayService(
      @Value("${razorpay.key.id:}") String keyId,
      @Value("${razorpay.key.secret:}") String keySecret,
      @Value("${app.auth.secret}") String fallbackSecret) {
    this.keyId = keyId == null ? "" : keyId.trim();
    this.keySecret = keySecret == null ? "" : keySecret.trim();
    this.fallbackSecret = fallbackSecret;
  }

  public boolean isLiveConfigured() {
    return !keyId.isEmpty() && !keySecret.isEmpty() && !keyId.equals("rzp_test_sandbox");
  }

  public String publicKeyId() {
    return isLiveConfigured() ? keyId : "rzp_test_sandbox";
  }

  public String createOrder(int amountPaise, String receipt) {
    if (!isLiveConfigured()) {
      return "order_test_" + UUID.randomUUID().toString().replace("-", "").substring(0, 14);
    }
    try {
      String auth = Base64.getEncoder()
          .encodeToString((keyId + ":" + keySecret).getBytes(StandardCharsets.UTF_8));
      String body = mapper.writeValueAsString(Map.of(
          "amount", amountPaise,
          "currency", "INR",
          "receipt", receipt
      ));
      HttpRequest req = HttpRequest.newBuilder()
          .uri(URI.create("https://api.razorpay.com/v1/orders"))
          .header("Authorization", "Basic " + auth)
          .header("Content-Type", "application/json")
          .POST(HttpRequest.BodyPublishers.ofString(body))
          .build();
      HttpResponse<String> res = http.send(req, HttpResponse.BodyHandlers.ofString());
      if (res.statusCode() < 200 || res.statusCode() >= 300) {
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Razorpay order creation failed");
      }
      JsonNode node = mapper.readTree(res.body());
      return node.path("id").asText();
    } catch (ResponseStatusException ex) {
      throw ex;
    } catch (Exception e) {
      throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Unable to reach Razorpay API");
    }
  }

  public String signOrderPayment(String orderId, String paymentId) {
    String secret = isLiveConfigured() ? keySecret : fallbackSecret;
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      byte[] raw = mac.doFinal((orderId + "|" + paymentId).getBytes(StandardCharsets.UTF_8));
      StringBuilder sb = new StringBuilder(raw.length * 2);
      for (byte b : raw) sb.append(String.format("%02x", b));
      return sb.toString();
    } catch (Exception e) {
      throw new IllegalStateException("Razorpay signature error", e);
    }
  }

  public boolean verifySignature(String orderId, String paymentId, String signature) {
    if (orderId == null || paymentId == null || signature == null) return false;
    String expected = signOrderPayment(orderId, paymentId);
    return MessageDigest.isEqual(
        expected.getBytes(StandardCharsets.UTF_8),
        signature.trim().getBytes(StandardCharsets.UTF_8));
  }
}
