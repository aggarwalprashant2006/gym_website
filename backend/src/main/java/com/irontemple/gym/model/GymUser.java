package com.irontemple.gym.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "users")
public class GymUser {
  public enum Role { ADMIN, OWNER, TRAINER, CLIENT }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private Role role;

  @Column(nullable = false, length = 80)
  private String name;

  @Column(length = 20)
  private String phone;
  @Column(length = 20)
  private String whatsapp;
  @Column(length = 100)
  private String email;

  @JsonIgnore
  @Column(name = "pin_hash", nullable = false, length = 64)
  private String pinHash;

  @Column(length = 120)
  private String specialty;
  @Column(name = "experience_years")
  private Integer experienceYears;
  @Column(length = 80)
  private String timing;
  @Column(length = 20)
  private String availability = "available";
  @Column(name = "avail_note", length = 120)
  private String availNote;
  @Column(length = 300)
  private String qualifications;
  @Column(length = 300)
  private String bio;

  @Lob
  @Column(columnDefinition = "LONGTEXT")
  private String photo;

  @Column(name = "ref_code", length = 24)
  private String refCode;
  @Column(name = "referred_by_id")
  private Long referredById;
  @Column(name = "join_date", length = 20)
  private String joinDate;
  @Column(name = "valid_till", length = 20)
  private String validTill;
  @Column(name = "last_paid", length = 20)
  private String lastPaid;
  @Column(name = "last_amount")
  private Integer lastAmount;
  @Column(name = "last_mode", length = 20)
  private String lastMode;

  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Role getRole() { return role; }
  public void setRole(Role role) { this.role = role; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getPhone() { return phone; }
  public void setPhone(String phone) { this.phone = phone; }
  public String getWhatsapp() { return whatsapp; }
  public void setWhatsapp(String whatsapp) { this.whatsapp = whatsapp; }
  public String getEmail() { return email; }
  public void setEmail(String email) { this.email = email; }
  public String getPinHash() { return pinHash; }
  public void setPinHash(String pinHash) { this.pinHash = pinHash; }
  public String getSpecialty() { return specialty; }
  public void setSpecialty(String specialty) { this.specialty = specialty; }
  public Integer getExperienceYears() { return experienceYears; }
  public void setExperienceYears(Integer experienceYears) { this.experienceYears = experienceYears; }
  public String getTiming() { return timing; }
  public void setTiming(String timing) { this.timing = timing; }
  public String getAvailability() { return availability; }
  public void setAvailability(String availability) { this.availability = availability; }
  public String getAvailNote() { return availNote; }
  public void setAvailNote(String availNote) { this.availNote = availNote; }
  public String getQualifications() { return qualifications; }
  public void setQualifications(String qualifications) { this.qualifications = qualifications; }
  public String getBio() { return bio; }
  public void setBio(String bio) { this.bio = bio; }
  public String getPhoto() { return photo; }
  public void setPhoto(String photo) { this.photo = photo; }
  public String getRefCode() { return refCode; }
  public void setRefCode(String refCode) { this.refCode = refCode; }
  public Long getReferredById() { return referredById; }
  public void setReferredById(Long referredById) { this.referredById = referredById; }
  public String getJoinDate() { return joinDate; }
  public void setJoinDate(String joinDate) { this.joinDate = joinDate; }
  public String getValidTill() { return validTill; }
  public void setValidTill(String validTill) { this.validTill = validTill; }
  public String getLastPaid() { return lastPaid; }
  public void setLastPaid(String lastPaid) { this.lastPaid = lastPaid; }
  public Integer getLastAmount() { return lastAmount; }
  public void setLastAmount(Integer lastAmount) { this.lastAmount = lastAmount; }
  public String getLastMode() { return lastMode; }
  public void setLastMode(String lastMode) { this.lastMode = lastMode; }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
