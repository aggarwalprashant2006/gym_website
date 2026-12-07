package com.irontemple.gym.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "payments")
public class Payment {
  public enum Status { PAID, PENDING, FAILED, REJECTED }

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  @Column(name = "member_id")
  private Long memberId;
  @Column(name = "member_name", nullable = false, length = 80)
  private String memberName;
  @Column(name = "customer_phone", length = 20)
  private String customerPhone;
  @Column(name = "plan_name", length = 60)
  private String planName;
  @Column(nullable = false)
  private Integer amount;
  @Column(nullable = false)
  private Integer months;
  @Column(name = "pay_date", nullable = false, length = 20)
  private String date;
  @Column(nullable = false, length = 20)
  private String mode;
  @Column(nullable = false, length = 20)
  private String gateway = "CASH";
  @Column(name = "order_id", length = 80)
  private String orderId;
  @Column(name = "gateway_payment_id", length = 80)
  private String gatewayPaymentId;
  @Column(length = 40)
  private String utr;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 20)
  private Status status = Status.PAID;

  @Column(name = "valid_till", length = 20)
  private String validTill;
  @Column(name = "receipt_no", length = 40)
  private String receiptNo;
  @Column(name = "approved_by", length = 80)
  private String approvedBy;
  @Column(name = "created_at", nullable = false)
  private String createdAt = Instant.now().toString();

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public Long getMemberId() { return memberId; }
  public void setMemberId(Long memberId) { this.memberId = memberId; }
  public String getMemberName() { return memberName; }
  public void setMemberName(String memberName) { this.memberName = memberName; }
  public String getCustomerPhone() { return customerPhone; }
  public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
  public String getPlanName() { return planName; }
  public void setPlanName(String planName) { this.planName = planName; }
  public Integer getAmount() { return amount; }
  public void setAmount(Integer amount) { this.amount = amount; }
  public Integer getMonths() { return months; }
  public void setMonths(Integer months) { this.months = months; }
  public String getDate() { return date; }
  public void setDate(String date) { this.date = date; }
  public String getMode() { return mode; }
  public void setMode(String mode) { this.mode = mode; }
  public String getGateway() { return gateway; }
  public void setGateway(String gateway) { this.gateway = gateway; }
  public String getOrderId() { return orderId; }
  public void setOrderId(String orderId) { this.orderId = orderId; }
  public String getGatewayPaymentId() { return gatewayPaymentId; }
  public void setGatewayPaymentId(String gatewayPaymentId) { this.gatewayPaymentId = gatewayPaymentId; }
  public String getUtr() { return utr; }
  public void setUtr(String utr) { this.utr = utr; }
  public Status getStatus() { return status; }
  public void setStatus(Status status) { this.status = status; }
  public String getValidTill() { return validTill; }
  public void setValidTill(String validTill) { this.validTill = validTill; }
  public String getReceiptNo() { return receiptNo; }
  public void setReceiptNo(String receiptNo) { this.receiptNo = receiptNo; }
  public String getApprovedBy() { return approvedBy; }
  public void setApprovedBy(String approvedBy) { this.approvedBy = approvedBy; }
  public String getCreatedAt() { return createdAt; }
  public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
