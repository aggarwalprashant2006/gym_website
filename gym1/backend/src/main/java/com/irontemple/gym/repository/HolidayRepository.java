package com.irontemple.gym.repository;

import com.irontemple.gym.model.Holiday;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HolidayRepository extends JpaRepository<Holiday, Long> {
  List<Holiday> findAllByOrderByDateAsc();
}
