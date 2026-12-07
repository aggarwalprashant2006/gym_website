package com.irontemple.gym.repository;

import com.irontemple.gym.model.MembershipPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MembershipPlanRepository extends JpaRepository<MembershipPlan, Long> {
  List<MembershipPlan> findAllByOrderBySortOrderAscIdAsc();
}
