package com.unistudent.api.repository;

import com.unistudent.api.entity.Subject;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
    @EntityGraph(attributePaths = {"department"})
    List<Subject> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"department"})
    Optional<Subject> findWithDetailsById(Long id);

    boolean existsByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCaseAndIdNot(String code, Long id);
}
