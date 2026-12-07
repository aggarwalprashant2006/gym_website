package com.irontemple.gym.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "batches")
public class Batch {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, length = 60)
  private String name;
  @Column(name = "batch_time", nullable = false, length = 60)
  private String time;
  @Column(length = 60)
  private String days;
  @Column(name = "trainer_id")
  private Long trainerId;

  @ElementCollection(fetch = FetchType.EAGER)
  @CollectionTable(name = "batch_members", joinColumns = @JoinColumn(name = "batch_id"))
  @Column(name = "member_id")
  private List<Long> memberIds = new ArrayList<>();

  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getTime() { return time; }
  public void setTime(String time) { this.time = time; }
  public String getDays() { return days; }
  public void setDays(String days) { this.days = days; }
  public Long getTrainerId() { return trainerId; }
  public void setTrainerId(Long trainerId) { this.trainerId = trainerId; }
  public List<Long> getMemberIds() { return memberIds; }
  public void setMemberIds(List<Long> memberIds) { this.memberIds = memberIds != null ? memberIds : new ArrayList<>(); }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
