package com.irontemple.gym.repository;

import com.irontemple.gym.model.Batch;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BatchRepository extends JpaRepository<Batch, Long> {
  List<Batch> findAllByOrderByIdDesc();
}
