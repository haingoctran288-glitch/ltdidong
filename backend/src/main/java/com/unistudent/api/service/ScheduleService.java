package com.unistudent.api.service;

import com.unistudent.api.dto.ScheduleCancelDateRequest;
import com.unistudent.api.dto.ScheduleRequest;
import com.unistudent.api.dto.ScheduleResponse;
import com.unistudent.api.entity.*;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ScheduleService {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final ScheduleRepository scheduleRepository;
    private final ScheduleCancellationRepository cancellationRepository;
    private final CourseClassRepository courseClassRepository;
    private final SubjectRepository subjectRepository;
    private final DepartmentRepository departmentRepository;
    private final LecturerRepository lecturerRepository;

    public ScheduleService(
            ScheduleRepository scheduleRepository,
            ScheduleCancellationRepository cancellationRepository,
            CourseClassRepository courseClassRepository,
            SubjectRepository subjectRepository,
            DepartmentRepository departmentRepository,
            LecturerRepository lecturerRepository) {
        this.scheduleRepository = scheduleRepository;
        this.cancellationRepository = cancellationRepository;
        this.courseClassRepository = courseClassRepository;
        this.subjectRepository = subjectRepository;
        this.departmentRepository = departmentRepository;
        this.lecturerRepository = lecturerRepository;
    }

    @Transactional(readOnly = true)
    public List<ScheduleResponse> getAllSchedules() {
        return scheduleRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ScheduleResponse createSchedule(ScheduleRequest req) {
        Schedule s = new Schedule();
        s.setCreatedAt(Instant.now());
        applyRequest(s, req);
        s = scheduleRepository.saveAndFlush(s);
        return toResponse(s);
    }

    @Transactional
    public ScheduleResponse updateSchedule(Long id, ScheduleRequest req) {
        Schedule s = scheduleRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SCHEDULE_NOT_FOUND", "Không tìm thấy lịch"));
        if (isWholeSchedulePast(s)) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "SCHEDULE_PAST_LOCKED", "Lịch học / thi đã qua, không thể chỉnh sửa");
        }
        applyRequest(s, req);
        s = scheduleRepository.saveAndFlush(s);
        return toResponse(s);
    }

    @Transactional
    public void deleteSchedule(Long id) {
        Schedule s = scheduleRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SCHEDULE_NOT_FOUND", "Không tìm thấy lịch"));
        if (isWholeSchedulePast(s)) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "SCHEDULE_PAST_LOCKED", "Lịch học / thi đã qua, không thể xóa");
        }
        scheduleRepository.delete(s);
    }

    @Transactional
    public ScheduleResponse cancelDateOrSchedule(Long id, ScheduleCancelDateRequest req) {
        Schedule s = scheduleRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SCHEDULE_NOT_FOUND", "Không tìm thấy lịch"));

        LocalDate targetDate = ("regular_class".equals(s.getScheduleType()) && req != null && req.getCanceledDate() != null && !req.getCanceledDate().isBlank())
                ? LocalDate.parse(req.getCanceledDate().trim())
                : s.getStartDate();

        if (isDateTimePast(targetDate, s.getEndTime())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "SCHEDULE_PAST_LOCKED", "Buổi học / thi đã qua thời gian diễn ra, không thể hủy lịch");
        }

        String reason = (req != null && req.getReason() != null && !req.getReason().isBlank())
                ? req.getReason().trim()
                : "Lịch học buổi này đã được báo hủy.";

        if ("regular_class".equals(s.getScheduleType()) && req != null && req.getCanceledDate() != null && !req.getCanceledDate().isBlank()) {
            LocalDate date = LocalDate.parse(req.getCanceledDate().trim());
            ScheduleCancellation existing = cancellationRepository.findByScheduleIdAndCanceledDate(id, date).orElse(null);
            if (existing == null) {
                ScheduleCancellation sc = new ScheduleCancellation();
                sc.setSchedule(s);
                sc.setCanceledDate(date);
                sc.setReason(reason);
                sc.setCreatedAt(Instant.now());
                cancellationRepository.saveAndFlush(sc);
            } else {
                existing.setReason(reason);
                cancellationRepository.saveAndFlush(existing);
            }
        } else {
            s.setStatus("canceled");
            s.setUpdatedAt(Instant.now());
            scheduleRepository.saveAndFlush(s);
        }
        return toResponse(s);
    }

    @Transactional
    public ScheduleResponse restoreDateOrSchedule(Long id, String dateStr) {
        Schedule s = scheduleRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SCHEDULE_NOT_FOUND", "Không tìm thấy lịch"));

        LocalDate targetDate = (dateStr != null && !dateStr.isBlank())
                ? LocalDate.parse(dateStr.trim())
                : s.getStartDate();

        if (isDateTimePast(targetDate, s.getEndTime())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "SCHEDULE_PAST_LOCKED", "Buổi học / thi đã qua thời gian diễn ra, không thể khôi phục");
        }

        if (dateStr != null && !dateStr.isBlank()) {
            LocalDate date = LocalDate.parse(dateStr.trim());
            cancellationRepository.findByScheduleIdAndCanceledDate(id, date)
                    .ifPresent(cancellationRepository::delete);
        }
        if ("canceled".equals(s.getStatus())) {
            s.setStatus("active");
            s.setUpdatedAt(Instant.now());
            scheduleRepository.saveAndFlush(s);
        }
        return toResponse(s);
    }

    private boolean isDateTimePast(LocalDate date, LocalTime endTime) {
        if (date == null) return false;
        LocalDate today = LocalDate.now();
        if (date.isBefore(today)) return true;
        if (date.isAfter(today)) return false;
        return endTime != null && LocalTime.now().isAfter(endTime);
    }

    private boolean isWholeSchedulePast(Schedule s) {
        if (s.getEndDate() == null) return false;
        if ("regular_class".equals(s.getScheduleType())) {
            return isDateTimePast(s.getEndDate(), s.getEndTime());
        }
        return isDateTimePast(s.getEndDate(), s.getEndTime());
    }

    private void applyRequest(Schedule s, ScheduleRequest req) {
        CourseClass cc = null;
        if (req.getCourseClassId() != null) {
            cc = courseClassRepository.findWithDetailsById(req.getCourseClassId())
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CC_NOT_FOUND", "Không tìm thấy lớp học phần"));
        }

        Subject subject = subjectRepository.findWithDetailsById(req.getSubjectId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SUBJECT_NOT_FOUND", "Không tìm thấy môn học"));
        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));
        Lecturer lecturer = lecturerRepository.findWithDetailsById(req.getLecturerId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "LECTURER_NOT_FOUND", "Không tìm thấy giảng viên"));

        if (lecturer.getUser() == null || lecturer.getUser().getStatus() != UserStatus.active) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "LECTURER_NOT_ACTIVE", "Giảng viên phải đang hoạt động");
        }

        Lecturer proctor2 = null;
        if (req.getProctor2LecturerId() != null) {
            proctor2 = lecturerRepository.findWithDetailsById(req.getProctor2LecturerId())
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "PROCTOR2_NOT_FOUND", "Không tìm thấy giám thị 2"));
        }

        s.setCourseClass(cc);
        s.setSubject(subject);
        s.setDepartment(dept);
        s.setLecturer(lecturer);
        s.setProctor2Lecturer(proctor2);
        s.setScheduleType(req.getType());
        s.setBuilding(req.getBuilding().trim());
        s.setRoom(req.getRoom().trim());
        s.setDayOfWeek(req.getDayOfWeek());
        s.setFromPeriod(req.getFromPeriod());
        s.setToPeriod(req.getToPeriod());
        s.setStartTime(LocalTime.parse(req.getStartTime().trim()));
        s.setEndTime(LocalTime.parse(req.getEndTime().trim()));
        s.setStartDate(LocalDate.parse(req.getStartDate().trim()));
        s.setEndDate(LocalDate.parse(req.getEndDate().trim()));
        s.setExamFormat(req.getExamFormat());
        s.setExamDurationMinutes(req.getExamDurationMinutes());
        s.setStatus("canceled".equalsIgnoreCase(req.getStatus()) ? "canceled" : "active");
        s.setUpdatedAt(Instant.now());
    }

    private ScheduleResponse toResponse(Schedule s) {
        ScheduleResponse res = new ScheduleResponse();
        res.setId(s.getId());
        if (s.getCourseClass() != null) {
            res.setCourseClassId(s.getCourseClass().getId());
            res.setCourseClassCode(s.getCourseClass().getCode());
        }
        if (s.getSubject() != null) {
            res.setSubjectId(s.getSubject().getId());
            res.setSubjectCode(s.getSubject().getCode());
            res.setSubjectName(s.getSubject().getName());
        }
        if (s.getDepartment() != null) {
            res.setDepartmentId(s.getDepartment().getId());
            res.setDepartmentName(s.getDepartment().getName());
        }
        if (s.getLecturer() != null) {
            res.setLecturerId(s.getLecturer().getId());
            if (s.getLecturer().getUser() != null) {
                res.setLecturerName(s.getLecturer().getUser().getFullName());
            }
        }
        if (s.getProctor2Lecturer() != null) {
            res.setProctor2LecturerId(s.getProctor2Lecturer().getId());
            if (s.getProctor2Lecturer().getUser() != null) {
                res.setProctor2LecturerName(s.getProctor2Lecturer().getUser().getFullName());
            }
        }
        res.setType(s.getScheduleType());
        res.setBuilding(s.getBuilding());
        res.setRoom(s.getRoom());
        res.setDayOfWeek(s.getDayOfWeek());
        res.setFromPeriod(s.getFromPeriod());
        res.setToPeriod(s.getToPeriod());
        res.setStartTime(s.getStartTime() != null ? s.getStartTime().format(TIME_FMT) : null);
        res.setEndTime(s.getEndTime() != null ? s.getEndTime().format(TIME_FMT) : null);
        res.setStartDate(s.getStartDate() != null ? s.getStartDate().toString() : null);
        res.setEndDate(s.getEndDate() != null ? s.getEndDate().toString() : null);
        res.setExamFormat(s.getExamFormat());
        res.setExamDurationMinutes(s.getExamDurationMinutes());
        res.setStatus(s.getStatus());

        List<ScheduleCancellation> cancels = cancellationRepository.findByScheduleId(s.getId());
        Map<String, String> reasons = new LinkedHashMap<>();
        List<String> dates = cancels.stream().map(c -> {
            String d = c.getCanceledDate().toString();
            reasons.put(d, c.getReason() != null ? c.getReason() : "Lịch học buổi này đã được báo hủy.");
            return d;
        }).toList();
        res.setCanceledDates(dates);
        res.setCanceledReasons(reasons);
        return res;
    }
}
