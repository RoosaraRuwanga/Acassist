package com.acassist.repository;

import com.acassist.model.StudyBlock;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudyBlockRepository extends JpaRepository<StudyBlock, Long> {
    List<StudyBlock> findByOwnerIdOrderByBlockDateAscStartTimeAsc(Long ownerId);

    Optional<StudyBlock> findByIdAndOwnerId(Long id, Long ownerId);
}
