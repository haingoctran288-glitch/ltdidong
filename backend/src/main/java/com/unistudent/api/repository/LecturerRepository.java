package com.unistudent.api.repository;

import com.unistudent.api.entity.Lecturer;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface LecturerRepository extends JpaRepository<Lecturer, Long> {
    @EntityGraph(attributePaths = {"department"})
    Optional<Lecturer> findByUserId(Long userId);
}
