package com.unistudent.api.service;

import com.unistudent.api.dto.StudentResponse;
import com.unistudent.api.dto.StudentUpdateRequest;
import com.unistudent.api.entity.AdministrativeClass;
import com.unistudent.api.entity.Department;
import com.unistudent.api.entity.Student;
import com.unistudent.api.entity.User;
import com.unistudent.api.entity.UserStatus;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.AdministrativeClassRepository;
import com.unistudent.api.repository.AttendanceRecordRepository;
import com.unistudent.api.repository.DepartmentRepository;
import com.unistudent.api.repository.StudentRepository;
import com.unistudent.api.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final AdministrativeClassRepository administrativeClassRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final EntityManager entityManager;

    public StudentService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository,
            AdministrativeClassRepository administrativeClassRepository,
            AttendanceRecordRepository attendanceRecordRepository,
            EntityManager entityManager) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.administrativeClassRepository = administrativeClassRepository;
        this.attendanceRecordRepository = attendanceRecordRepository;
        this.entityManager = entityManager;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudents(String status, Long departmentId) {
        return studentRepository.findAllByOrderByIdAsc()
                .stream()
                .filter(s -> {
                    User u = s.getUser();
                    if (u == null) return false;
                    if (status != null && !status.isBlank() && !"all".equalsIgnoreCase(status)) {
                        if (!u.getStatus().name().equalsIgnoreCase(status)) return false;
                    }
                    if (departmentId != null) {
                        if (s.getDepartment() == null || !departmentId.equals(s.getDepartment().getId())) return false;
                    }
                    return true;
                })
                .map(StudentService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getPendingCount() {
        return studentRepository.countByUserStatus(UserStatus.pending);
    }

    @Transactional
    public StudentResponse updateStudent(Long studentId, StudentUpdateRequest req) {
        Student student = studentRepository.findWithDetailsById(studentId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên"));

        User user = student.getUser();
        String code = req.getCode().trim().toUpperCase();
        String email = req.getEmail().trim().toLowerCase();
        String phone = req.getPhone() != null ? req.getPhone().trim() : null;

        if (userRepository.existsByCodeIgnoreCaseAndIdNot(code, user.getId())) {
            throw new AuthException(HttpStatus.CONFLICT, "CODE_EXISTS", "MSSV đã tồn tại");
        }
        if (userRepository.existsByEmailIgnoreCaseAndIdNot(email, user.getId())) {
            throw new AuthException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "Email này đã được sử dụng");
        }
        if (phone != null && !phone.isEmpty() && userRepository.existsByPhoneAndIdNot(phone, user.getId())) {
            throw new AuthException(HttpStatus.CONFLICT, "DUPLICATE_PHONE", "Số điện thoại này đã được đăng ký");
        }

        Department dept = null;
        if (req.getDepartmentId() != null) {
            dept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));
        }

        AdministrativeClass adminClass = student.getAdministrativeClass();
        if (req.getAdministrativeClassId() != null) {
            adminClass = administrativeClassRepository.findById(req.getAdministrativeClassId())
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Không tìm thấy Lớp hành chính"));
        } else if (req.getStudentClass() != null) {
            String clsCode = req.getStudentClass().trim();
            if (clsCode.isEmpty()) {
                adminClass = null;
            } else {
                adminClass = administrativeClassRepository.findByCodeIgnoreCase(clsCode)
                        .orElseThrow(() -> new AuthException(HttpStatus.BAD_REQUEST, "CLASS_NOT_FOUND", "Không tìm thấy Lớp hành chính có mã: " + clsCode));
            }
        }

        user.setCode(code);
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setStatus(parseStatus(req.getStatus()));
        user.setUpdatedAt(Instant.now());
        userRepository.saveAndFlush(user);

        student.setAdministrativeClass(adminClass);
        student.setDepartment(dept);
        studentRepository.saveAndFlush(student);

        return toResponse(student);
    }

    @Transactional
    public StudentResponse approveStudent(Long studentId) {
        Student student = studentRepository.findWithDetailsById(studentId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên"));
        User user = student.getUser();
        user.setStatus(UserStatus.active);
        user.setUpdatedAt(Instant.now());
        userRepository.saveAndFlush(user);
        return toResponse(student);
    }

    @Transactional
    public StudentResponse toggleLock(Long studentId) {
        Student student = studentRepository.findWithDetailsById(studentId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên"));
        User user = student.getUser();
        user.setStatus(user.getStatus() == UserStatus.locked ? UserStatus.active : UserStatus.locked);
        user.setUpdatedAt(Instant.now());
        userRepository.saveAndFlush(user);
        return toResponse(student);
    }

    @Transactional
    public void deleteStudent(Long studentId) {
        Student student = studentRepository.findWithDetailsById(studentId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên"));

        User user = student.getUser();
        attendanceRecordRepository.deleteAllByStudentId(studentId);
        entityManager.createNativeQuery("DELETE FROM course_class_students WHERE student_id = :sid")
                .setParameter("sid", studentId)
                .executeUpdate();

        if (user != null) {
            entityManager.createNativeQuery("DELETE FROM lost_found_posts WHERE author_user_id = :uid")
                    .setParameter("uid", user.getId())
                    .executeUpdate();
            entityManager.createNativeQuery("DELETE FROM market_posts WHERE author_user_id = :uid")
                    .setParameter("uid", user.getId())
                    .executeUpdate();
        }

        studentRepository.delete(student);
        studentRepository.flush();

        if (user != null) {
            userRepository.delete(user);
            userRepository.flush();
        }
    }

    private UserStatus parseStatus(String raw) {
        if ("locked".equalsIgnoreCase(raw)) return UserStatus.locked;
        if ("pending".equalsIgnoreCase(raw)) return UserStatus.pending;
        return UserStatus.active;
    }

    public static StudentResponse toResponse(Student s) {
        StudentResponse res = new StudentResponse();
        User u = s.getUser();
        res.setId(s.getId());
        if (u != null) {
            res.setUserId(u.getId());
            res.setCode(u.getCode());
            res.setFullName(u.getFullName());
            res.setEmail(u.getEmail());
            res.setPhone(u.getPhone());
            res.setStatus(u.getStatus().name());
            res.setAvatarColor(u.getAvatarColor());
        }
        if (s.getAdministrativeClass() != null) {
            res.setAdministrativeClassId(s.getAdministrativeClass().getId());
            res.setAdministrativeClassCode(s.getAdministrativeClass().getCode());
            res.setAdministrativeClassName(s.getAdministrativeClass().getName());
            res.setStudentClass(s.getAdministrativeClass().getCode());
        }
        if (s.getDepartment() != null) {
            res.setDepartmentId(s.getDepartment().getId());
            res.setDepartmentName(s.getDepartment().getName());
        }
        return res;
    }
}
