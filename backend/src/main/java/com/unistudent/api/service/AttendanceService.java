package com.unistudent.api.service;

import com.unistudent.api.dto.*;
import com.unistudent.api.entity.*;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class AttendanceService {

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VN_DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final CourseClassRepository courseClassRepository;
    private final ScheduleRepository scheduleRepository;
    private final ScheduleCancellationRepository scheduleCancellationRepository;
    private final AttendanceSessionRepository attendanceSessionRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final StudentRepository studentRepository;
    private final StudentService studentService;

    public AttendanceService(
            CourseClassRepository courseClassRepository,
            ScheduleRepository scheduleRepository,
            ScheduleCancellationRepository scheduleCancellationRepository,
            AttendanceSessionRepository attendanceSessionRepository,
            AttendanceRecordRepository attendanceRecordRepository,
            StudentRepository studentRepository,
            StudentService studentService
    ) {
        this.courseClassRepository = courseClassRepository;
        this.scheduleRepository = scheduleRepository;
        this.scheduleCancellationRepository = scheduleCancellationRepository;
        this.attendanceSessionRepository = attendanceSessionRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.studentRepository = studentRepository;
        this.studentService = studentService;
    }

    @Transactional(readOnly = true)
    public AttendanceOverviewResponse getOverview() {
        LocalDate today = LocalDate.now(ZONE_ID);
        LocalTime nowTime = LocalTime.now(ZONE_ID);

        List<CourseClass> courseClasses = courseClassRepository.findAllByOrderByIdAsc();
        List<AttendanceCourseClassDto> resultClasses = new ArrayList<>();

        for (CourseClass cc : courseClasses) {
            if (!"active".equalsIgnoreCase(cc.getStatus())) {
                continue;
            }
            CourseClass detailed = courseClassRepository.findWithDetailsById(cc.getId()).orElse(cc);

            AttendanceCourseClassDto ccDto = new AttendanceCourseClassDto();
            ccDto.setId(detailed.getId());
            ccDto.setCode(detailed.getCode());
            ccDto.setSubjectName(detailed.getSubject() != null ? detailed.getSubject().getName() : "");
            ccDto.setDepartmentName(detailed.getDepartment() != null ? detailed.getDepartment().getName() : "");
            ccDto.setLecturerName(detailed.getLecturer() != null && detailed.getLecturer().getUser() != null
                    ? detailed.getLecturer().getUser().getFullName()
                    : "Chưa phân công");

            List<StudentResponse> studentList = new ArrayList<>();
            if (detailed.getStudents() != null) {
                detailed.getStudents().stream()
                        .map(StudentService::toResponse)
                        .sorted(Comparator.comparing(StudentResponse::getCode, Comparator.nullsLast(String::compareTo)))
                        .forEach(studentList::add);
            }
            ccDto.setStudents(studentList);
            ccDto.setSessions(buildSessionsForCourseClass(detailed, today, nowTime));
            resultClasses.add(ccDto);
        }

        AttendanceOverviewResponse response = new AttendanceOverviewResponse();
        response.setTodayIso(today.toString());
        response.setTodayFormatted(today.format(VN_DATE_FMT));
        response.setCourseClasses(resultClasses);
        return response;
    }

    @Transactional
    public AttendanceSessionDto openOrRotateQr(OpenRotateQrRequest req) {
        if (req.getCourseClassId() == null || req.getSessionDate() == null
                || req.getFromPeriod() == null || req.getToPeriod() == null) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Thiếu thông tin buổi điểm danh.");
        }

        LocalDate sessionDate = LocalDate.parse(req.getSessionDate().trim());
        LocalTime startTime = parseTimeOrDefault(req.getStartTime(), periodToStartTime(req.getFromPeriod()));
        LocalTime endTime = parseTimeOrDefault(req.getEndTime(), periodToEndTime(req.getToPeriod()));

        LocalDate today = LocalDate.now(ZONE_ID);
        LocalTime nowTime = LocalTime.now(ZONE_ID);
        String timeStatus = resolveTimeStatus(sessionDate, startTime, endTime, today, nowTime);
        if (!"ongoing".equals(timeStatus)) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "QR_NOT_ALLOWED",
                    "Chỉ được phép mở hoặc đổi mã QR khi buổi học đang diễn ra hôm nay."
            );
        }

        AttendanceSession session = findOrCreateSession(
                req.getCourseClassId(),
                req.getScheduleId(),
                sessionDate,
                req.getFromPeriod(),
                req.getToPeriod(),
                startTime,
                endTime,
                Boolean.TRUE.equals(req.getIsMakeup())
        );

        boolean active = req.getActive() == null || req.getActive();
        if (active) {
            session.setQrToken(generateQrToken(session.getCourseClass().getCode(), sessionDate));
            session.setQrActive(true);
            session.setQrExpiresAt(LocalDateTime.now(ZONE_ID).plusSeconds(10));
        } else {
            session.setQrActive(false);
        }
        session.setUpdatedAt(Instant.now());
        AttendanceSession saved = attendanceSessionRepository.save(session);
        return toSessionDto(saved, today, nowTime);
    }

    @Transactional
    public AttendanceSessionDto rotateQr(Long sessionId) {
        AttendanceSession session = attendanceSessionRepository.findById(sessionId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy phiên điểm danh."));

        LocalDate today = LocalDate.now(ZONE_ID);
        LocalTime nowTime = LocalTime.now(ZONE_ID);
        String timeStatus = resolveTimeStatus(
                session.getSessionDate(), session.getStartTime(), session.getEndTime(), today, nowTime
        );
        if (!"ongoing".equals(timeStatus)) {
            session.setQrActive(false);
            session.setUpdatedAt(Instant.now());
            attendanceSessionRepository.save(session);
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "QR_NOT_ALLOWED",
                    "Buổi học không trong khung giờ đang diễn ra, không thể đổi mã QR."
            );
        }

        session.setQrToken(generateQrToken(session.getCourseClass().getCode(), session.getSessionDate()));
        session.setQrActive(true);
        session.setQrExpiresAt(LocalDateTime.now(ZONE_ID).plusSeconds(10));
        session.setUpdatedAt(Instant.now());
        AttendanceSession saved = attendanceSessionRepository.save(session);
        return toSessionDto(saved, today, nowTime);
    }

    @Transactional
    public AttendanceSessionDto stopQr(Long sessionId) {
        AttendanceSession session = attendanceSessionRepository.findById(sessionId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy phiên điểm danh."));

        session.setQrActive(false);
        session.setUpdatedAt(Instant.now());
        AttendanceSession saved = attendanceSessionRepository.save(session);
        return toSessionDto(saved, LocalDate.now(ZONE_ID), LocalTime.now(ZONE_ID));
    }

    @Transactional
    public AttendanceSessionDto saveManualAttendance(ManualAttendanceRequest req) {
        if (req.getCourseClassId() == null || req.getSessionDate() == null
                || req.getFromPeriod() == null || req.getToPeriod() == null
                || req.getStudentId() == null || req.getStatus() == null) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Thiếu thông tin cập nhật điểm danh.");
        }

        String normalizedStatus = req.getStatus().trim().toLowerCase();
        if (!"present".equals(normalizedStatus) && !"absent".equals(normalizedStatus)) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_STATUS", "Trạng thái điểm danh phải là 'present' hoặc 'absent'.");
        }

        LocalDate sessionDate = LocalDate.parse(req.getSessionDate().trim());
        LocalTime startTime = parseTimeOrDefault(req.getStartTime(), periodToStartTime(req.getFromPeriod()));
        LocalTime endTime = parseTimeOrDefault(req.getEndTime(), periodToEndTime(req.getToPeriod()));

        LocalDate today = LocalDate.now(ZONE_ID);
        LocalTime nowTime = LocalTime.now(ZONE_ID);
        String timeStatus = resolveTimeStatus(sessionDate, startTime, endTime, today, nowTime);
        if ("future".equals(timeStatus) || "today_upcoming".equals(timeStatus)) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "SESSION_NOT_STARTED",
                    "Buổi học chưa diễn ra, chưa thể cập nhật điểm danh."
            );
        }

        AttendanceSession session = findOrCreateSession(
                req.getCourseClassId(),
                req.getScheduleId(),
                sessionDate,
                req.getFromPeriod(),
                req.getToPeriod(),
                startTime,
                endTime,
                Boolean.TRUE.equals(req.getIsMakeup())
        );

        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên."));

        AttendanceRecord record = attendanceRecordRepository
                .findBySessionIdAndStudentId(session.getId(), student.getId())
                .orElseGet(AttendanceRecord::new);

        record.setSession(session);
        record.setStudent(student);
        record.setStatus(normalizedStatus);
        record.setCheckInMethod("MANUAL");
        record.setCheckedInAt("present".equals(normalizedStatus) ? LocalDateTime.now(ZONE_ID) : null);
        attendanceRecordRepository.save(record);

        return toSessionDto(session, today, nowTime);
    }

    private List<AttendanceSessionDto> buildSessionsForCourseClass(CourseClass cc, LocalDate today, LocalTime nowTime) {
        Map<String, AttendanceSessionDto> map = new LinkedHashMap<>();

        List<Schedule> schedules = scheduleRepository.findByCourseClassIdOrderByIdAsc(cc.getId());
        for (Schedule sch : schedules) {
            if (!"active".equalsIgnoreCase(sch.getStatus())) {
                continue;
            }
            Set<LocalDate> canceledDates = new HashSet<>();
            for (ScheduleCancellation c : scheduleCancellationRepository.findByScheduleId(sch.getId())) {
                canceledDates.add(c.getCanceledDate());
            }

            int fromP = sch.getFromPeriod() != null ? sch.getFromPeriod() : 1;
            int toP = sch.getToPeriod() != null ? sch.getToPeriod() : 5;
            LocalTime sTime = sch.getStartTime() != null ? sch.getStartTime() : periodToStartTime(fromP);
            LocalTime eTime = sch.getEndTime() != null ? sch.getEndTime() : periodToEndTime(toP);
            String room = sch.getRoom() != null ? sch.getRoom() : "—";
            String building = sch.getBuilding() != null ? sch.getBuilding() : "";

            if ("regular_class".equals(sch.getScheduleType())) {
                LocalDate start = sch.getStartDate();
                LocalDate end = sch.getEndDate();
                if (start != null && end != null && !end.isBefore(start)) {
                    LocalDate limitEnd = start.plusDays(180);
                    LocalDate effectiveEnd = end.isAfter(limitEnd) ? limitEnd : end;
                    for (LocalDate d = start; !d.isAfter(effectiveEnd); d = d.plusDays(1)) {
                        int uniDow = d.getDayOfWeek().getValue() + 1; // Mon=2..Sun=8
                        if (sch.getDayOfWeek() != null && sch.getDayOfWeek() != uniDow) {
                            continue;
                        }
                        if (canceledDates.contains(d)) {
                            continue;
                        }
                        String key = buildSessionKey(cc.getId(), d, fromP, toP);
                        if (!map.containsKey(key)) {
                            AttendanceSessionDto dto = new AttendanceSessionDto();
                            dto.setSessionKey(key);
                            dto.setCourseClassId(cc.getId());
                            dto.setScheduleId(sch.getId());
                            dto.setSessionDate(d.toString());
                            dto.setFromPeriod(fromP);
                            dto.setToPeriod(toP);
                            dto.setStartTime(formatTime(sTime));
                            dto.setEndTime(formatTime(eTime));
                            dto.setIsMakeup(false);
                            dto.setRoom(room);
                            dto.setBuilding(building);
                            dto.setQrActive(false);
                            dto.setTimeStatus(resolveTimeStatus(d, sTime, eTime, today, nowTime));
                            dto.setPresentCount(0);
                            dto.setRecords(new LinkedHashMap<>());
                            map.put(key, dto);
                        }
                    }
                }
            } else {
                LocalDate d = sch.getStartDate();
                if (d != null && !canceledDates.contains(d)) {
                    String key = buildSessionKey(cc.getId(), d, fromP, toP);
                    AttendanceSessionDto dto = new AttendanceSessionDto();
                    dto.setSessionKey(key);
                    dto.setCourseClassId(cc.getId());
                    dto.setScheduleId(sch.getId());
                    dto.setSessionDate(d.toString());
                    dto.setFromPeriod(fromP);
                    dto.setToPeriod(toP);
                    dto.setStartTime(formatTime(sTime));
                    dto.setEndTime(formatTime(eTime));
                    dto.setIsMakeup("makeup_class".equals(sch.getScheduleType()));
                    dto.setRoom(room);
                    dto.setBuilding(building);
                    dto.setQrActive(false);
                    dto.setTimeStatus(resolveTimeStatus(d, sTime, eTime, today, nowTime));
                    dto.setPresentCount(0);
                    dto.setRecords(new LinkedHashMap<>());
                    map.put(key, dto);
                }
            }
        }

        List<AttendanceSession> persistedSessions = attendanceSessionRepository
                .findByCourseClassIdOrderBySessionDateAscFromPeriodAsc(cc.getId());
        for (AttendanceSession ps : persistedSessions) {
            AttendanceSessionDto dto = toSessionDto(ps, today, nowTime);
            AttendanceSessionDto existing = map.get(dto.getSessionKey());
            if (existing != null) {
                dto.setRoom(existing.getRoom());
                dto.setBuilding(existing.getBuilding());
                if (dto.getScheduleId() == null) {
                    dto.setScheduleId(existing.getScheduleId());
                }
            }
            map.put(dto.getSessionKey(), dto);
        }

        List<AttendanceSessionDto> list = new ArrayList<>(map.values());
        list.sort(Comparator.comparing(AttendanceSessionDto::getSessionDate)
                .thenComparing(AttendanceSessionDto::getFromPeriod));
        return list;
    }

    private AttendanceSession findOrCreateSession(
            Long courseClassId,
            Long scheduleId,
            LocalDate sessionDate,
            Integer fromPeriod,
            Integer toPeriod,
            LocalTime startTime,
            LocalTime endTime,
            boolean isMakeup
    ) {
        Optional<AttendanceSession> existing = attendanceSessionRepository
                .findByCourseClassIdAndSessionDateAndFromPeriodAndToPeriod(
                        courseClassId, sessionDate, fromPeriod, toPeriod
                );
        if (existing.isPresent()) {
            return existing.get();
        }

        CourseClass cc = courseClassRepository.findById(courseClassId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Không tìm thấy lớp học phần."));

        AttendanceSession created = new AttendanceSession();
        created.setCourseClass(cc);
        if (scheduleId != null) {
            scheduleRepository.findById(scheduleId).ifPresent(created::setSchedule);
        }
        created.setSessionDate(sessionDate);
        created.setFromPeriod(fromPeriod);
        created.setToPeriod(toPeriod);
        created.setStartTime(startTime);
        created.setEndTime(endTime);
        created.setIsMakeup(isMakeup);
        created.setQrActive(false);
        created.setCreatedAt(Instant.now());
        created.setUpdatedAt(Instant.now());
        return attendanceSessionRepository.save(created);
    }

    private AttendanceSessionDto toSessionDto(AttendanceSession session, LocalDate today, LocalTime nowTime) {
        AttendanceSessionDto dto = new AttendanceSessionDto();
        dto.setId(session.getId());
        dto.setSessionKey(buildSessionKey(
                session.getCourseClass().getId(),
                session.getSessionDate(),
                session.getFromPeriod(),
                session.getToPeriod()
        ));
        dto.setCourseClassId(session.getCourseClass().getId());
        dto.setScheduleId(session.getSchedule() != null ? session.getSchedule().getId() : null);
        dto.setSessionDate(session.getSessionDate().toString());
        dto.setFromPeriod(session.getFromPeriod());
        dto.setToPeriod(session.getToPeriod());
        dto.setStartTime(formatTime(session.getStartTime()));
        dto.setEndTime(formatTime(session.getEndTime()));
        dto.setIsMakeup(Boolean.TRUE.equals(session.getIsMakeup()));

        if (session.getSchedule() != null) {
            dto.setRoom(session.getSchedule().getRoom());
            dto.setBuilding(session.getSchedule().getBuilding());
        } else {
            dto.setRoom("—");
            dto.setBuilding("");
        }

        String timeStatus = resolveTimeStatus(
                session.getSessionDate(), session.getStartTime(), session.getEndTime(), today, nowTime
        );
        dto.setTimeStatus(timeStatus);
        dto.setQrToken(session.getQrToken());
        dto.setQrActive(Boolean.TRUE.equals(session.getQrActive()) && "ongoing".equals(timeStatus));
        dto.setQrExpiresAt(session.getQrExpiresAt() != null ? session.getQrExpiresAt().toString() : null);

        Map<Long, String> records = new LinkedHashMap<>();
        int presentCount = 0;
        for (AttendanceRecord r : attendanceRecordRepository.findBySessionId(session.getId())) {
            records.put(r.getStudent().getId(), r.getStatus());
            if ("present".equalsIgnoreCase(r.getStatus())) {
                presentCount++;
            }
        }
        dto.setRecords(records);
        dto.setPresentCount(presentCount);
        return dto;
    }

    private String resolveTimeStatus(LocalDate sessionDate, LocalTime startTime, LocalTime endTime,
                                     LocalDate today, LocalTime nowTime) {
        if (sessionDate.isBefore(today)) {
            return "past";
        }
        if (sessionDate.isAfter(today)) {
            return "future";
        }
        if (endTime != null && nowTime.isAfter(endTime)) {
            return "today_ended";
        }
        if (startTime != null && nowTime.isBefore(startTime)) {
            return "today_upcoming";
        }
        return "ongoing";
    }

    private String buildSessionKey(Long courseClassId, LocalDate date, Integer fromPeriod, Integer toPeriod) {
        return courseClassId + "_" + date + "_" + fromPeriod + "_" + toPeriod;
    }

    private String generateQrToken(String classCode, LocalDate date) {
        return "UNI-" + classCode + "-" + date + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private LocalTime parseTimeOrDefault(String value, LocalTime fallback) {
        if (value == null || value.trim().isEmpty()) {
            return fallback;
        }
        try {
            return LocalTime.parse(value.trim());
        } catch (Exception e) {
            return fallback;
        }
    }

    private String formatTime(LocalTime time) {
        if (time == null) {
            return "07:00";
        }
        return String.format("%02d:%02d", time.getHour(), time.getMinute());
    }

    private LocalTime periodToStartTime(int period) {
        int clamped = Math.max(1, Math.min(15, period));
        if (clamped <= 5) {
            return LocalTime.of(7, 30).plusMinutes((clamped - 1) * 50L);
        }
        if (clamped <= 10) {
            return LocalTime.of(12, 30).plusMinutes((clamped - 6) * 50L);
        }
        return LocalTime.of(17, 30).plusMinutes((clamped - 11) * 50L);
    }

    private LocalTime periodToEndTime(int period) {
        return periodToStartTime(period).plusMinutes(45);
    }
}
