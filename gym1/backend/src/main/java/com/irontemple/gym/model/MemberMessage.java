package com.irontemple.gym.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "member_messages")
public class MemberMessage {
  public enum Status { OPEN, DONE }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(name = "member_id", nullable = false)
  private Long memberId;
  @Column(name = "member_name", nullable = false, length = 80)
  private String memberName;
  @Column(name = "member_phone", length = 20)
  private String memberPhone;
  @Column(name = "trainer_id")
  private Long trainerId;
  @Column(length = 80)
  private String topic;
  @Column(name = "message_text", nullable = false, length = 600)
  private String text;
  @Column(name = "reply_text", length = 600)
  private String reply;
  @Column(name = "replied_by", length = 80)
  private String repliedBy;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private Status status = Status.OPEN;

  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Long getMemberId() { return memberId; }
  public void setMemberId(Long memberId) { this.memberId = memberId; }
  public String getMemberName() { return memberName; }
  public void setMemberName(String memberName) { this.memberName = memberName; }
  public String getMemberPhone() { return memberPhone; }
  public void setMemberPhone(String memberPhone) { this.memberPhone = memberPhone; }
  public Long getTrainerId() { return trainerId; }
  public void setTrainerId(Long trainerId) { this.trainerId = trainerId; }
  public String getTopic() { return topic; }
  public void setTopic(String topic) { this.topic = topic; }
  public String getText() { return text; }
  public void setText(String text) { this.text = text; }
  public String getReply() { return reply; }
  public void setReply(String reply) { this.reply = reply; }
  public String getRepliedBy() { return repliedBy; }
  public void setRepliedBy(String repliedBy) { this.repliedBy = repliedBy; }
  public Status getStatus() { return status; }
  public void setStatus(Status status) { this.status = status; }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
