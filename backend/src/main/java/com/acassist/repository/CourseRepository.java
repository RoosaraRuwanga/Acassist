package com.acassist.repository;

import com.acassist.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByOwnerId(Long ownerId);

    Optional<Course> findByOwnerIdAndLmsCourseId(Long ownerId, Long lmsCourseId);

    Optional<Course> findByOwnerIdAndName(Long ownerId, String name);
}
