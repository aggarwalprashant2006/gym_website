package com.irontemple.gym.model;

import jakarta.persistence.*;

@Entity
@Table(name = "membership_plans")
public class MembershipPlan {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(nullable = false, length = 60)
  private String name;
  @Column(nullable = false)
  private Integer months = 1;
  @Column(nullable = false)
  private Integer price = 0;
  @Column(length = 255)
  private String perks;
  @Column(name = "sort_order", nullable = false)
  private Integer sortOrder = 0;

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public Integer getMonths() { return months; }
  public void setMonths(Integer months) { this.months = months; }
  public Integer getPrice() { return price; }
  public void setPrice(Integer price) { this.price = price; }
  public String getPerks() { return perks; }
  public void setPerks(String perks) { this.perks = perks; }
  public Integer getSortOrder() { return sortOrder; }
  public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
}
