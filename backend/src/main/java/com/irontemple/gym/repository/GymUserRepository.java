package com.irontemple.gym.repository;

import com.irontemple.gym.model.GymUser;
import com.irontemple.gym.model.GymUser.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface GymUserRepository extends JpaRepository<GymUser, Long> {
  List<GymUser> findByRoleOrderByIdDesc(Role role);
  Optional<GymUser> findFirstByRole(Role role);
  long countByRole(Role role);

  @Query("SELECT u FROM GymUser u WHERE u.role = :role AND u.phone LIKE CONCAT('%', :last10)")
  List<GymUser> findByRoleAndPhoneSuffix(@Param("role") Role role, @Param("last10") String last10);

  Optional<GymUser> findFirstByRefCodeIgnoreCase(String refCode);
}
