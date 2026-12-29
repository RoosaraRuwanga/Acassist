package com.acassist.repository;

import com.acassist.model.BusyDay;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BusyDayRepository extends JpaRepository<BusyDay, Long> {
    List<BusyDay> findByOwnerId(Long ownerId);

    Optional<BusyDay> findByIdAndOwnerId(Long id, Long ownerId);
}