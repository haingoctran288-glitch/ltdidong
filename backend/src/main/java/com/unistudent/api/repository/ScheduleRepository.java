package com.unistudent.api.repository;

import com.unistudent.api.entity.Schedule;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ScheduleRepository extends JpaRepository<Schedule, Long> {
    @EntityGraph(attributePaths = {
            "courseClass",
            "subject",
            "department",
            "lecturer",
            "lecturer.user",
            "proctor2Lecturer",
            "proctor2Lecturer.user"
    })
    List<Schedule> findAllByOrderByIdAsc();

    @EntityGraph(attributePaths = {
            "courseClass",
            "subject",
            "department",
            "lecturer",
            "lecturer.user",
            "proctor2Lecturer",
            "proctor2Lecturer.user"
    })
    Optional<Schedule> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"courseClass", "subject", "department", "lecturer", "lecturer.user"})
    List<Schedule> findByCourseClassIdOrderByIdAsc(Long courseClassId);
}
