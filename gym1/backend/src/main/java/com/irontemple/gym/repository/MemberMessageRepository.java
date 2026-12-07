package com.irontemple.gym.repository;

import com.irontemple.gym.model.MemberMessage;
import com.irontemple.gym.model.MemberMessage.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MemberMessageRepository extends JpaRepository<MemberMessage, Long> {
  List<MemberMessage> findAllByOrderByCreatedAtDesc();
  List<MemberMessage> findByMemberIdOrderByCreatedAtDesc(Long memberId);
  void deleteByStatus(Status status);
}
