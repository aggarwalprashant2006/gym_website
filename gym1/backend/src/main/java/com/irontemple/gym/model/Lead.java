package com.irontemple.gym.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "leads")
public class Lead {
  public enum Type { TRIAL, CONTACT }
  public enum Status { NEW, DONE }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Enumerated(EnumType.STRING)
  @Column(name = "lead_type", nullable = false, length = 20)
  private Type type = Type.TRIAL;

  @Column(nullable = false, length = 80)
  private String name;
  @Column(nullable = false, length = 20)
  private String phone;
  @Column(name = "preferred_date", length = 20)
  private String date;
  @Column(length = 30)
  private String slot;
  @Column(length = 60)
  private String goal;
  @Column(name = "interested_plan", length = 60)
  private String plan;
  @Column(name = "referral_code", length = 30)
  private String ref;
  @Column(name = "message_text", length = 600)
  private String msg;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private Status status = Status.NEW;

  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Type getType() { return type; }
  public void setType(Type type) { this.type = type; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getPhone() { return phone; }
  public void setPhone(String phone) { this.phone = phone; }
  public String getDate() { return date; }
  public void setDate(String date) { this.date = date; }
  public String getSlot() { return slot; }
  public void setSlot(String slot) { this.slot = slot; }
  public String getGoal() { return goal; }
  public void setGoal(String goal) { this.goal = goal; }
  public String getPlan() { return plan; }
  public void setPlan(String plan) { this.plan = plan; }
  public String getRef() { return ref; }
  public void setRef(String ref) { this.ref = ref; }
  public String getMsg() { return msg; }
  public void setMsg(String msg) { this.msg = msg; }
  public Status getStatus() { return status; }
  public void setStatus(Status status) { this.status = status; }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
