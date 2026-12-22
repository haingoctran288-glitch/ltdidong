package com.unistudent.api.service;

import com.unistudent.api.dto.CourseClassDetailResponse;
import com.unistudent.api.dto.CourseClassRequest;
import com.unistudent.api.dto.CourseClassResponse;
import com.unistudent.api.dto.StudentResponse;
import com.unistudent.api.entity.*;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class CourseClassService {

    private final CourseClassRepository courseClassRepository;
    private final SubjectRepository subjectRepository;
    private final DepartmentRepository departmentRepository;
    private final LecturerRepository lecturerRepository;
    private final StudentRepository studentRepository;

    public CourseClassService(
            CourseClassRepository courseClassRepository,
            SubjectRepository subjectRepository,
            DepartmentRepository departmentRepository,
            LecturerRepository lecturerRepository,
            StudentRepository studentRepository) {
        this.courseClassRepository = courseClassRepository;
        this.subjectRepository = subjectRepository;
        this.departmentRepository = departmentRepository;
        this.lecturerRepository = lecturerRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseClassResponse> getAllCourseClasses() {
        return courseClassRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseClassDetailResponse getCourseClassDetail(Long id) {
        CourseClass cc = courseClassRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CC_NOT_FOUND", "Không tìm thấy lớp học phần"));

        CourseClassDetailResponse detail = new CourseClassDetailResponse();
        CourseClassResponse base = toResponse(cc);
        detail.setId(base.getId());
        detail.setCode(base.getCode());
        detail.setSubjectId(base.getSubjectId());
        detail.setSubjectCode(base.getSubjectCode());
        detail.setSubjectName(base.getSubjectName());
        detail.setDepartmentId(base.getDepartmentId());
        detail.setDepartmentName(base.getDepartmentName());
        detail.setLecturerId(base.getLecturerId());
        detail.setLecturerName(base.getLecturerName());
        detail.setSemester(base.getSemester());
        detail.setStatus(base.getStatus());
        detail.setStudentCount(base.getStudentCount());
        detail.setStudentIds(base.getStudentIds());

        List<StudentResponse> students = cc.getStudents().stream()
                .sorted(Comparator.comparing(Student::getId))
                .map(StudentService::toResponse)
                .toList();
        detail.setStudents(students);
        return detail;
    }

    @Transactional
    public CourseClassResponse createCourseClass(CourseClassRequest req) {
        String code = req.getCode().trim().toUpperCase();
        if (courseClassRepository.existsByCodeIgnoreCase(code)) {
            throw new AuthException(HttpStatus.CONFLICT, "CC_CODE_EXISTS", "Mã lớp học phần đã tồn tại");
        }

        CourseClass cc = new CourseClass();
        cc.setCode(code);
        cc.setCreatedAt(Instant.now());
        applyRequest(cc, req);
        cc = courseClassRepository.saveAndFlush(cc);
        return toResponse(cc);
    }

    @Transactional
    public CourseClassResponse updateCourseClass(Long id, CourseClassRequest req) {
        CourseClass cc = courseClassRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CC_NOT_FOUND", "Không tìm thấy lớp học phần"));

        String code = req.getCode().trim().toUpperCase();
        if (courseClassRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new AuthException(HttpStatus.CONFLICT, "CC_CODE_EXISTS", "Mã lớp học phần đã tồn tại");
        }

        cc.setCode(code);
        applyRequest(cc, req);
        cc = courseClassRepository.saveAndFlush(cc);
        return toResponse(cc);
    }

    @Transactional(readOnly = true)
    public Map<Long, String> getSubjectStudentConflicts(Long subjectId, String semester, Long excludeCourseClassId) {
        if (subjectId == null) {
            return Map.of();
        }
        String effectiveSemester = (semester != null && !semester.isBlank()) ? semester.trim() : "HK1-2026";
        List<CourseClass> sameSubjectClasses = courseClassRepository
                .findBySubjectIdAndSemesterIgnoreCaseOrderByIdAsc(subjectId, effectiveSemester);

        Map<Long, String> conflicts = new LinkedHashMap<>();
        for (CourseClass other : sameSubjectClasses) {
            if (excludeCourseClassId != null && excludeCourseClassId.equals(other.getId())) {
                continue;
            }
            if (other.getStudents() != null) {
                for (Student st : other.getStudents()) {
                    conflicts.putIfAbsent(st.getId(), other.getCode());
                }
            }
        }
        return conflicts;
    }

    @Transactional
    public void deleteCourseClass(Long id) {
        CourseClass cc = courseClassRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CC_NOT_FOUND", "Không tìm thấy lớp học phần"));
        try {
            courseClassRepository.delete(cc);
            courseClassRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new AuthException(HttpStatus.CONFLICT, "CC_IN_USE", "Không thể xóa lớp học phần đang có lịch học hoặc phiên điểm danh");
        }
    }

    private void applyRequest(CourseClass cc, CourseClassRequest req) {
        Subject subject = subjectRepository.findWithDetailsById(req.getSubjectId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SUBJECT_NOT_FOUND", "Không tìm thấy môn học"));
        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));
        Lecturer lecturer = lecturerRepository.findWithDetailsById(req.getLecturerId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "LECTURER_NOT_FOUND", "Không tìm thấy giảng viên"));

        if (lecturer.getUser() == null || lecturer.getUser().getStatus() != UserStatus.active) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "LECTURER_NOT_ACTIVE", "Giảng viên phụ trách phải đang hoạt động");
        }
        if (subject.getDepartment() != null && !subject.getDepartment().getId().equals(dept.getId())) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "SUBJECT_DEPARTMENT_MISMATCH",
                    "Khoa / Viện đào tạo của lớp học phần phải khớp với Khoa quản lý môn học ("
                            + subject.getDepartment().getName() + ")"
            );
        }
        if (lecturer.getDepartment() == null || !lecturer.getDepartment().getId().equals(dept.getId())) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "LECTURER_DEPARTMENT_MISMATCH",
                    "Giảng viên phụ trách phải thuộc đúng Khoa / Viện quản lý môn học (" + dept.getName() + ")"
            );
        }

        Set<Student> enrolled = new LinkedHashSet<>();
        for (Long sid : req.getStudentIds()) {
            Student st = studentRepository.findWithDetailsById(sid)
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên ID: " + sid));
            if (st.getUser() == null || st.getUser().getStatus() != UserStatus.active) {
                throw new AuthException(HttpStatus.BAD_REQUEST, "STUDENT_NOT_ACTIVE", "Chỉ sinh viên đang hoạt động mới có thể tham gia lớp học phần");
            }
            enrolled.add(st);
        }

        String semester = req.getSemester() != null && !req.getSemester().isBlank()
                ? req.getSemester().trim()
                : "HK1-2026";

        Map<Long, String> conflicts = getSubjectStudentConflicts(subject.getId(), semester, cc.getId());
        for (Student st : enrolled) {
            String conflictClassCode = conflicts.get(st.getId());
            if (conflictClassCode != null) {
                String mssv = st.getUser() != null ? st.getUser().getCode() : String.valueOf(st.getId());
                String fullName = st.getUser() != null ? st.getUser().getFullName() : "";
                throw new AuthException(
                        HttpStatus.BAD_REQUEST,
                        "DUPLICATE_SUBJECT_ENROLLMENT",
                        "Không thể lưu: Sinh viên " + mssv + " (" + fullName + ") đã thuộc lớp "
                                + conflictClassCode + " của môn " + subject.getCode()
                );
            }
        }

        cc.setSubject(subject);
        cc.setDepartment(dept);
        cc.setLecturer(lecturer);
        cc.setSemester(semester);
        cc.setStatus("active");
        cc.setStudents(enrolled);
        cc.setUpdatedAt(Instant.now());
    }

    private CourseClassResponse toResponse(CourseClass cc) {
        CourseClassResponse res = new CourseClassResponse();
        res.setId(cc.getId());
        res.setCode(cc.getCode());
        if (cc.getSubject() != null) {
            res.setSubjectId(cc.getSubject().getId());
            res.setSubjectCode(cc.getSubject().getCode());
            res.setSubjectName(cc.getSubject().getName());
        }
        if (cc.getDepartment() != null) {
            res.setDepartmentId(cc.getDepartment().getId());
            res.setDepartmentName(cc.getDepartment().getName());
        }
        if (cc.getLecturer() != null) {
            res.setLecturerId(cc.getLecturer().getId());
            if (cc.getLecturer().getUser() != null) {
                res.setLecturerName(cc.getLecturer().getUser().getFullName());
            }
        }
        res.setSemester(cc.getSemester());
        res.setStatus(cc.getStatus());
        List<Long> sids = cc.getStudents().stream()
                .map(Student::getId)
                .sorted()
                .toList();
        res.setStudentIds(sids);
        res.setStudentCount(sids.size());
        return res;
    }
}
