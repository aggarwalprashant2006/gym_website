package com.irontemple.gym.model;

import jakarta.persistence.*;

@Entity
@Table(name = "holidays")
public class Holiday {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(name = "holiday_date", nullable = false, length = 20)
  private String date;
  @Column(nullable = false, length = 100)
  private String title;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getDate() { return date; }
  public void setDate(String date) { this.date = date; }
  public String getTitle() { return title; }
  public void setTitle(String title) { this.title = title; }
}
