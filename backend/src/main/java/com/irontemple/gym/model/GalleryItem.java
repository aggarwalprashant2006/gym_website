package com.irontemple.gym.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "gallery_items")
public class GalleryItem {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Lob
  @Column(nullable = false, columnDefinition = "LONGTEXT")
  private String photo;
  @Column(length = 100)
  private String caption;
  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getPhoto() { return photo; }
  public void setPhoto(String photo) { this.photo = photo; }
  public String getCaption() { return caption; }
  public void setCaption(String caption) { this.caption = caption; }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
