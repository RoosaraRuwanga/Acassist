package com.acassist.repository;

import com.acassist.model.AvailabilityDay;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AvailabilityRepository extends JpaRepository<AvailabilityDay, Long> {
    List<AvailabilityDay> findByOwnerId(Long ownerId);

    void deleteByOwnerId(Long ownerId);
}
