package com.unistudent.api.repository;

import com.unistudent.api.entity.CourseClass;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseClassRepository extends JpaRepository<CourseClass, Long> {
    @EntityGraph(attributePaths = {"subject", "department", "lecturer", "lecturer.user", "students"})
    List<CourseClass> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"subject", "department", "lecturer", "lecturer.user", "students", "students.user", "students.administrativeClass", "students.department"})
    Optional<CourseClass> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"subject", "students", "students.user"})
    List<CourseClass> findBySubjectIdAndSemesterIgnoreCaseOrderByIdAsc(Long subjectId, String semester);

    boolean existsByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCaseAndIdNot(String code, Long id);
    long countBySubjectId(Long subjectId);
}
