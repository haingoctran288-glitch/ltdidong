package com.unistudent.api.repository;

import com.unistudent.api.entity.Lecturer;
import com.unistudent.api.entity.UserStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface LecturerRepository extends JpaRepository<Lecturer, Long> {
    @EntityGraph(attributePaths = {"department"})
    Optional<Lecturer> findByUserId(Long userId);

    @EntityGraph(attributePaths = {"user", "department"})
    List<Lecturer> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"user", "department"})
    Optional<Lecturer> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"user", "department"})
    List<Lecturer> findByDepartmentIdOrderByIdAsc(Long departmentId);

    long countByDepartmentId(Long departmentId);

    @Query("SELECT COUNT(l) FROM Lecturer l WHERE l.user.status = :status")
    long countByUserStatus(@Param("status") UserStatus status);

    Optional<Lecturer> findFirstByDepartmentIdAndPosition(Long departmentId, String position);
}
