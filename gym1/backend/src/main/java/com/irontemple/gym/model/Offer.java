package com.irontemple.gym.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "offers")
public class Offer {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, length = 100)
  private String title;
  @Column(nullable = false, length = 255)
  private String detail;
  @Column(name = "promo_code", length = 30)
  private String code;
  @Column(name = "valid_till", length = 20)
  private String validTill;
  @Column(nullable = false, length = 20)
  private String color = "red";
  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getTitle() { return title; }
  public void setTitle(String title) { this.title = title; }
  public String getDetail() { return detail; }
  public void setDetail(String detail) { this.detail = detail; }
  public String getCode() { return code; }
  public void setCode(String code) { this.code = code; }
  public String getValidTill() { return validTill; }
  public void setValidTill(String validTill) { this.validTill = validTill; }
  public String getColor() { return color; }
  public void setColor(String color) { this.color = color; }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
