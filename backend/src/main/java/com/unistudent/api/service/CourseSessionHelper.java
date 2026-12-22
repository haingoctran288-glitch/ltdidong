package com.unistudent.api.service;

import com.unistudent.api.entity.AttendanceSession;
import com.unistudent.api.entity.Schedule;
import com.unistudent.api.entity.ScheduleCancellation;
import com.unistudent.api.repository.AttendanceSessionRepository;
import com.unistudent.api.repository.ScheduleCancellationRepository;
import com.unistudent.api.repository.ScheduleRepository;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Component
public class CourseSessionHelper {

    private final ScheduleRepository scheduleRepository;
    private final ScheduleCancellationRepository cancellationRepository;
    private final AttendanceSessionRepository attendanceSessionRepository;

    public CourseSessionHelper(
            ScheduleRepository scheduleRepository,
            ScheduleCancellationRepository cancellationRepository,
            AttendanceSessionRepository attendanceSessionRepository
    ) {
        this.scheduleRepository = scheduleRepository;
        this.cancellationRepository = cancellationRepository;
        this.attendanceSessionRepository = attendanceSessionRepository;
    }

    public int countValidScheduledSessions(Long courseClassId) {
        if (courseClassId == null) {
            return 0;
        }
        Set<String> keys = new LinkedHashSet<>();
        List<Schedule> schedules = scheduleRepository.findByCourseClassIdOrderByIdAsc(courseClassId);
        for (Schedule sch : schedules) {
            if (!"active".equalsIgnoreCase(sch.getStatus())) {
                continue;
            }
            Set<LocalDate> canceledDates = new HashSet<>();
            for (ScheduleCancellation c : cancellationRepository.findByScheduleId(sch.getId())) {
                canceledDates.add(c.getCanceledDate());
            }

            int fromP = sch.getFromPeriod() != null ? sch.getFromPeriod() : 1;
            int toP = sch.getToPeriod() != null ? sch.getToPeriod() : 5;

            if ("regular_class".equals(sch.getScheduleType())) {
                LocalDate start = sch.getStartDate();
                LocalDate end = sch.getEndDate();
                if (start != null && end != null && !end.isBefore(start)) {
                    LocalDate limitEnd = start.plusDays(180);
                    LocalDate effectiveEnd = end.isAfter(limitEnd) ? limitEnd : end;
                    for (LocalDate d = start; !d.isAfter(effectiveEnd); d = d.plusDays(1)) {
                        int uniDow = d.getDayOfWeek().getValue() + 1;
                        if (sch.getDayOfWeek() != null && sch.getDayOfWeek() != uniDow) {
                            continue;
                        }
                        if (!canceledDates.contains(d)) {
                            keys.add(courseClassId + "_" + d + "_" + fromP + "_" + toP);
                        }
                    }
                }
            } else {
                LocalDate d = sch.getStartDate();
                if (d != null && !canceledDates.contains(d)) {
                    keys.add(courseClassId + "_" + d + "_" + fromP + "_" + toP);
                }
            }
        }

        List<AttendanceSession> persisted = attendanceSessionRepository
                .findByCourseClassIdOrderBySessionDateAscFromPeriodAsc(courseClassId);
        for (AttendanceSession ps : persisted) {
            keys.add(courseClassId + "_" + ps.getSessionDate() + "_" + ps.getFromPeriod() + "_" + ps.getToPeriod());
        }
        return keys.size();
    }
}
