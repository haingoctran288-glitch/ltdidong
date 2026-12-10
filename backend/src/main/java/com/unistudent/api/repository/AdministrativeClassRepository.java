package com.unistudent.api.repository;

import com.unistudent.api.entity.AdministrativeClass;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdministrativeClassRepository extends JpaRepository<AdministrativeClass, Long> {
    @EntityGraph(attributePaths = {"department", "advisorLecturer", "advisorLecturer.user"})
    List<AdministrativeClass> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {"department", "advisorLecturer", "advisorLecturer.user"})
    List<AdministrativeClass> findByDepartmentIdOrderByIdAsc(Long departmentId);

    @EntityGraph(attributePaths = {"department", "advisorLecturer", "advisorLecturer.user"})
    Optional<AdministrativeClass> findWithDetailsById(Long id);

    Optional<AdministrativeClass> findByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCase(String code);
    boolean existsByCodeIgnoreCaseAndIdNot(String code, Long id);
}
