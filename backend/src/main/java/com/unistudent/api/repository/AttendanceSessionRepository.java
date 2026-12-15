package com.unistudent.api.repository;

import com.unistudent.api.entity.AttendanceSession;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession, Long> {
    @EntityGraph(attributePaths = {"courseClass", "schedule"})
    List<AttendanceSession> findByCourseClassIdOrderBySessionDateAscFromPeriodAsc(Long courseClassId);

    Optional<AttendanceSession> findByCourseClassIdAndSessionDateAndFromPeriodAndToPeriod(
            Long courseClassId, LocalDate sessionDate, Integer fromPeriod, Integer toPeriod
    );

    @EntityGraph(attributePaths = {"courseClass", "courseClass.subject", "schedule"})
    Optional<AttendanceSession> findByQrToken(String qrToken);
}
