package com.irontemple.gym.repository;

import com.irontemple.gym.model.TransformationStory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransformationStoryRepository extends JpaRepository<TransformationStory, Long> {
  List<TransformationStory> findAllByOrderByCreatedAtDesc();
}
