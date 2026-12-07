package com.irontemple.gym.repository;

import com.irontemple.gym.model.Lead;
import com.irontemple.gym.model.Lead.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeadRepository extends JpaRepository<Lead, Long> {
  List<Lead> findAllByOrderByCreatedAtDesc();
  void deleteByStatus(Status status);
}
