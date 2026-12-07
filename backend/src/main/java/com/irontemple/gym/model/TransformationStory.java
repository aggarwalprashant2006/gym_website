package com.irontemple.gym.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "transformation_stories")
public class TransformationStory {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(name = "member_name", nullable = false, length = 80)
  private String name;
  @Column(name = "result_text", length = 60)
  private String result;
  private Integer months;
  @Lob
  @Column(name = "before_photo", columnDefinition = "LONGTEXT")
  private String before;
  @Lob
  @Column(name = "after_photo", columnDefinition = "LONGTEXT")
  private String after;
  @Column(name = "story_text", length = 600)
  private String text;
  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getResult() { return result; }
  public void setResult(String result) { this.result = result; }
  public Integer getMonths() { return months; }
  public void setMonths(Integer months) { this.months = months; }
  public String getBefore() { return before; }
  public void setBefore(String before) { this.before = before; }
  public String getAfter() { return after; }
  public void setAfter(String after) { this.after = after; }
  public String getText() { return text; }
  public void setText(String text) { this.text = text; }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
