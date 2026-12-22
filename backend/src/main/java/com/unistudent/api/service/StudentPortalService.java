package com.unistudent.api.service;

import com.unistudent.api.entity.*;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class StudentPortalService {

    private static final ZoneId ZONE_ID = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VN_DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final CourseClassRepository courseClassRepository;
    private final ScheduleRepository scheduleRepository;
    private final ScheduleCancellationRepository scheduleCancellationRepository;
    private final AttendanceSessionRepository attendanceSessionRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final CourseSessionHelper courseSessionHelper;

    public StudentPortalService(
            UserRepository userRepository,
            StudentRepository studentRepository,
            CourseClassRepository courseClassRepository,
            ScheduleRepository scheduleRepository,
            ScheduleCancellationRepository scheduleCancellationRepository,
            AttendanceSessionRepository attendanceSessionRepository,
            AttendanceRecordRepository attendanceRecordRepository,
            CourseSessionHelper courseSessionHelper
    ) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.courseClassRepository = courseClassRepository;
        this.scheduleRepository = scheduleRepository;
        this.scheduleCancellationRepository = scheduleCancellationRepository;
        this.attendanceSessionRepository = attendanceSessionRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.courseSessionHelper = courseSessionHelper;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboard(String emailOrCode) {
        Student student = resolveStudent(emailOrCode);
        LocalDate today = LocalDate.now(ZONE_ID);
        LocalTime nowTime = LocalTime.now(ZONE_ID);

        List<CourseClass> enrolled = findEnrolledCourseClasses(student.getId());
        List<Map<String, Object>> allSessions = new ArrayList<>();
        List<Map<String, Object>> enrolledCourseSummaries = new ArrayList<>();

        int totalConducted = 0;
        int totalPresent = 0;

        for (CourseClass cc : enrolled) {
            List<Map<String, Object>> classSessions = expandCourseClassSessions(cc, student.getId(), today, nowTime);
            allSessions.addAll(classSessions);

            int classConducted = 0;
            int classPresent = 0;
            for (Map<String, Object> s : classSessions) {
                String ts = (String) s.get("timeStatus");
                if ("past".equals(ts) || "today_ended".equals(ts) || "ongoing".equals(ts)) {
                    classConducted++;
                    String attStatus = (String) s.get("attendanceStatus");
                    if ("present".equalsIgnoreCase(attStatus) || "late".equalsIgnoreCase(attStatus)) {
                        classPresent++;
                    }
                }
            }
            totalConducted += classConducted;
            totalPresent += classPresent;

            Map<String, Object> courseItem = new LinkedHashMap<>();
            courseItem.put("courseClassId", cc.getId());
            courseItem.put("courseClassCode", cc.getCode());
            courseItem.put("subjectName", cc.getSubject() != null ? cc.getSubject().getName() : "");
            courseItem.put("lecturerName", cc.getLecturer() != null && cc.getLecturer().getUser() != null
                    ? cc.getLecturer().getUser().getFullName() : "Chưa phân công");
            courseItem.put("conductedCount", classConducted);
            courseItem.put("completedSessions", classConducted);
            courseItem.put("totalScheduledSessions", courseSessionHelper.countValidScheduledSessions(cc.getId()));
            courseItem.put("presentCount", classPresent);
            courseItem.put("attendedSessions", classPresent);
            enrolledCourseSummaries.add(courseItem);
        }

        allSessions.sort(Comparator
                .comparing((Map<String, Object> m) -> (String) m.get("sessionDate"))
                .thenComparing(m -> (Integer) m.get("fromPeriod")));

        List<Map<String, Object>> todaySchedules = new ArrayList<>();
        List<Map<String, Object>> upcomingSchedules = new ArrayList<>();
        String todayIso = today.toString();

        for (Map<String, Object> s : allSessions) {
            String d = (String) s.get("sessionDate");
            if (todayIso.equals(d)) {
                todaySchedules.add(s);
            } else if (d.compareTo(todayIso) > 0 && upcomingSchedules.size() < 6) {
                upcomingSchedules.add(s);
            }
        }

        int rate = totalConducted > 0 ? Math.round((totalPresent * 100.0f) / totalConducted) : 100;

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("todayIso", todayIso);
        res.put("todayFormatted", today.format(VN_DATE_FMT));
        res.put("enrolledCourseCount", enrolled.size());
        res.put("conductedSessionCount", totalConducted);
        res.put("presentSessionCount", totalPresent);
        res.put("attendanceRate", rate);
        res.put("todaySchedules", todaySchedules);
        res.put("upcomingSchedules", upcomingSchedules);
        res.put("enrolledCourses", enrolledCourseSummaries);
        return res;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getSchedules(String emailOrCode) {
        Student student = resolveStudent(emailOrCode);
        LocalDate today = LocalDate.now(ZONE_ID);
        LocalTime nowTime = LocalTime.now(ZONE_ID);

        List<CourseClass> enrolled = findEnrolledCourseClasses(student.getId());
        List<Map<String, Object>> allSessions = new ArrayList<>();
        for (CourseClass cc : enrolled) {
            allSessions.addAll(expandCourseClassSessions(cc, student.getId(), today, nowTime));
        }
        allSessions.sort(Comparator
                .comparing((Map<String, Object> m) -> (String) m.get("sessionDate"))
                .thenComparing(m -> (Integer) m.get("fromPeriod")));
        return allSessions;
    }

    @Transactional
    public Map<String, Object> checkInByQr(String emailOrCode, String qrTokenRaw) {
        if (qrTokenRaw == null || qrTokenRaw.trim().isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_QR", "Mã QR không hợp lệ.");
        }
        String qrToken = qrTokenRaw.trim();
        Student student = resolveStudent(emailOrCode);

        AttendanceSession session = attendanceSessionRepository.findByQrToken(qrToken)
                .orElseThrow(() -> new AuthException(
                        HttpStatus.NOT_FOUND,
                        "QR_NOT_FOUND",
                        "Mã QR không tồn tại hoặc đã được làm mới. Vui lòng quét mã mới nhất trên màn hình."
                ));

        LocalDateTime nowDt = LocalDateTime.now(ZONE_ID);
        if (!Boolean.TRUE.equals(session.getQrActive())) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "QR_INACTIVE",
                    "Phiên điểm danh QR đã tạm dừng hoặc kết thúc."
            );
        }
        if (session.getQrExpiresAt() != null && session.getQrExpiresAt().plusSeconds(3).isBefore(nowDt)) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "QR_EXPIRED",
                    "Mã QR đã hết hiệu lực. Vui lòng quét mã mới trên màn hình."
            );
        }

        CourseClass cc = courseClassRepository.findWithDetailsById(session.getCourseClass().getId())
                .orElse(session.getCourseClass());
        boolean isEnrolled = cc.getStudents() != null && cc.getStudents().stream()
                .anyMatch(s -> s.getId().equals(student.getId()));
        if (!isEnrolled) {
            throw new AuthException(
                    HttpStatus.FORBIDDEN,
                    "NOT_ENROLLED",
                    "Bạn không thuộc danh sách sinh viên của lớp học phần " + cc.getCode() + "."
            );
        }

        AttendanceRecord record = attendanceRecordRepository
                .findBySessionIdAndStudentId(session.getId(), student.getId())
                .orElseGet(AttendanceRecord::new);
        record.setSession(session);
        record.setStudent(student);
        record.setStatus("present");
        record.setCheckInMethod("QR");
        record.setCheckedInAt(nowDt);
        attendanceRecordRepository.save(record);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("code", "CHECK_IN_OK");
        res.put("message", "Điểm danh thành công!");
        res.put("courseClassCode", cc.getCode());
        res.put("subjectName", cc.getSubject() != null ? cc.getSubject().getName() : "");
        res.put("sessionDate", session.getSessionDate().toString());
        res.put("fromPeriod", session.getFromPeriod());
        res.put("toPeriod", session.getToPeriod());
        res.put("checkedInAt", nowDt.toString());
        return res;
    }

    private Student resolveStudent(String emailOrCode) {
        User user = userRepository.findByEmailIgnoreCaseOrCodeIgnoreCase(emailOrCode, emailOrCode)
                .orElseThrow(() -> new AuthException(HttpStatus.UNAUTHORIZED, "USER_NOT_FOUND", "Không tìm thấy tài khoản."));
        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new AuthException(HttpStatus.FORBIDDEN, "NOT_A_STUDENT", "Tài khoản này không phải sinh viên."));
    }

    private List<CourseClass> findEnrolledCourseClasses(Long studentId) {
        List<CourseClass> all = courseClassRepository.findAllByOrderByIdAsc();
        List<CourseClass> enrolled = new ArrayList<>();
        for (CourseClass cc : all) {
            if (!"active".equalsIgnoreCase(cc.getStatus())) {
                continue;
            }
            CourseClass detailed = courseClassRepository.findWithDetailsById(cc.getId()).orElse(cc);
            boolean hasStudent = detailed.getStudents() != null && detailed.getStudents().stream()
                    .anyMatch(s -> s.getId().equals(studentId));
            if (hasStudent) {
                enrolled.add(detailed);
            }
        }
        return enrolled;
    }

    private List<Map<String, Object>> expandCourseClassSessions(
            CourseClass cc, Long studentId, LocalDate today, LocalTime nowTime
    ) {
        Map<String, Map<String, Object>> map = new LinkedHashMap<>();
        String subjectName = cc.getSubject() != null ? cc.getSubject().getName() : "";
        String lecturerName = cc.getLecturer() != null && cc.getLecturer().getUser() != null
                ? cc.getLecturer().getUser().getFullName() : "Chưa phân công";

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
            LocalTime sTime = sch.getStartTime() != null ? sch.getStartTime() : LocalTime.of(7, 30);
            LocalTime eTime = sch.getEndTime() != null ? sch.getEndTime() : LocalTime.of(11, 30);
            String building = sch.getBuilding() != null ? sch.getBuilding() : "";
            String room = sch.getRoom() != null ? sch.getRoom() : "—";
            String schType = sch.getScheduleType() != null ? sch.getScheduleType() : "regular_class";

            if ("regular_class".equals(schType)) {
                LocalDate start = sch.getStartDate();
                LocalDate end = sch.getEndDate();
                if (start != null && end != null && !end.isBefore(start)) {
                    LocalDate limitEnd = start.plusDays(180);
                    LocalDate effectiveEnd = end.isAfter(limitEnd) ? limitEnd : end;
                    for (LocalDate d = start; !d.isAfter(effectiveEnd); d = d.plusDays(1)) {
                        int uniDow = d.getDayOfWeek().getValue() + 1;
                        if (sch.getDayOfWeek() != null && sch.getDayOfWeek() != uniDow) continue;
                        if (canceledDates.contains(d)) continue;
                        String key = cc.getId() + "_" + d + "_" + fromP + "_" + toP;
                        map.putIfAbsent(key, buildSessionMap(
                                cc, subjectName, lecturerName, d, fromP, toP, sTime, eTime,
                                building, room, schType, today, nowTime
                        ));
                    }
                }
            } else {
                LocalDate d = sch.getStartDate();
                if (d != null && !canceledDates.contains(d)) {
                    String key = cc.getId() + "_" + d + "_" + fromP + "_" + toP;
                    map.putIfAbsent(key, buildSessionMap(
                            cc, subjectName, lecturerName, d, fromP, toP, sTime, eTime,
                            building, room, schType, today, nowTime
                    ));
                }
            }
        }

        List<AttendanceSession> persisted = attendanceSessionRepository
                .findByCourseClassIdOrderBySessionDateAscFromPeriodAsc(cc.getId());
        for (AttendanceSession ps : persisted) {
            String key = cc.getId() + "_" + ps.getSessionDate() + "_" + ps.getFromPeriod() + "_" + ps.getToPeriod();
            Map<String, Object> entry = map.get(key);
            if (entry == null) {
                entry = buildSessionMap(
                        cc, subjectName, lecturerName,
                        ps.getSessionDate(),
                        ps.getFromPeriod() != null ? ps.getFromPeriod() : 1,
                        ps.getToPeriod() != null ? ps.getToPeriod() : 5,
                        ps.getStartTime() != null ? ps.getStartTime() : LocalTime.of(7, 30),
                        ps.getEndTime() != null ? ps.getEndTime() : LocalTime.of(11, 30),
                        ps.getSchedule() != null && ps.getSchedule().getBuilding() != null ? ps.getSchedule().getBuilding() : "",
                        ps.getSchedule() != null && ps.getSchedule().getRoom() != null ? ps.getSchedule().getRoom() : "—",
                        Boolean.TRUE.equals(ps.getIsMakeup()) ? "makeup_class" : "regular_class",
                        today, nowTime
                );
                map.put(key, entry);
            }
            Optional<AttendanceRecord> rec = attendanceRecordRepository
                    .findBySessionIdAndStudentId(ps.getId(), studentId);
            if (rec.isPresent()) {
                entry.put("attendanceStatus", rec.get().getStatus());
            }
            entry.put("qrActive", Boolean.TRUE.equals(ps.getQrActive()) && "ongoing".equals(entry.get("timeStatus")));
        }

        return new ArrayList<>(map.values());
    }

    private Map<String, Object> buildSessionMap(
            CourseClass cc, String subjectName, String lecturerName,
            LocalDate date, int fromP, int toP, LocalTime sTime, LocalTime eTime,
            String building, String room, String schType, LocalDate today, LocalTime nowTime
    ) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("courseClassId", cc.getId());
        m.put("courseClassCode", cc.getCode());
        m.put("subjectName", subjectName);
        m.put("lecturerName", lecturerName);
        m.put("sessionDate", date.toString());
        m.put("dateFormatted", date.format(VN_DATE_FMT));
        m.put("fromPeriod", fromP);
        m.put("toPeriod", toP);
        m.put("startTime", String.format("%02d:%02d", sTime.getHour(), sTime.getMinute()));
        m.put("endTime", String.format("%02d:%02d", eTime.getHour(), eTime.getMinute()));
        m.put("building", building);
        m.put("room", room);
        m.put("scheduleType", schType);
        m.put("timeStatus", resolveTimeStatus(date, sTime, eTime, today, nowTime));
        m.put("attendanceStatus", "unmarked");
        m.put("qrActive", false);
        return m;
    }

    private String resolveTimeStatus(LocalDate sessionDate, LocalTime startTime, LocalTime endTime,
                                     LocalDate today, LocalTime nowTime) {
        if (sessionDate.isBefore(today)) return "past";
        if (sessionDate.isAfter(today)) return "future";
        if (endTime != null && nowTime.isAfter(endTime)) return "today_ended";
        if (startTime != null && nowTime.isBefore(startTime)) return "today_upcoming";
        return "ongoing";
    }
}
