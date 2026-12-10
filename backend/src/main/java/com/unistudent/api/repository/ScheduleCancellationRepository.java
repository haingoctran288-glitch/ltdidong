package com.unistudent.api.repository;

import com.unistudent.api.entity.ScheduleCancellation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ScheduleCancellationRepository extends JpaRepository<ScheduleCancellation, Long> {
    List<ScheduleCancellation> findByScheduleId(Long scheduleId);
    Optional<ScheduleCancellation> findByScheduleIdAndCanceledDate(Long scheduleId, LocalDate canceledDate);
}
