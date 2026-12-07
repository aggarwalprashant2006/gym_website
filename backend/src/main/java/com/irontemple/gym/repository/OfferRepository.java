package com.irontemple.gym.repository;

import com.irontemple.gym.model.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OfferRepository extends JpaRepository<Offer, Long> {
  List<Offer> findAllByOrderByIdDesc();
}
