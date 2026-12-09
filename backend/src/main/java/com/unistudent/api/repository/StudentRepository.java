package com.unistudent.api.repository;

import com.unistudent.api.entity.Student;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    @EntityGraph(attributePaths = {"department"})
    Optional<Student> findByUserId(Long userId);
}
