package com.irontemple.gym.repository;

import com.irontemple.gym.model.Payment;
import com.irontemple.gym.model.Payment.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
  List<Payment> findAllByOrderByCreatedAtDesc();
  List<Payment> findByMemberIdOrderByCreatedAtDesc(Long memberId);
  Optional<Payment> findByOrderId(String orderId);
  boolean existsByUtr(String utr);
  void deleteByStatus(Status status);
}
