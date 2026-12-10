package com.unistudent.api.repository;

import com.unistudent.api.entity.Student;
import com.unistudent.api.entity.UserStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    @EntityGraph(attributePaths = {"department", "administrativeClass"})
    Optional<Student> findByUserId(Long userId);

    @EntityGraph(attributePaths = {"user", "department", "administrativeClass"})
    List<Student> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"user", "department", "administrativeClass"})
    Optional<Student> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"user", "department", "administrativeClass"})
    List<Student> findByDepartmentIdOrderByIdAsc(Long departmentId);

    @EntityGraph(attributePaths = {"user", "department", "administrativeClass"})
    List<Student> findByAdministrativeClassIdOrderByIdAsc(Long administrativeClassId);

    long countByDepartmentId(Long departmentId);

    long countByAdministrativeClassId(Long administrativeClassId);

    @Query("SELECT COUNT(s) FROM Student s WHERE s.user.status = :status")
    long countByUserStatus(@Param("status") UserStatus status);
}
