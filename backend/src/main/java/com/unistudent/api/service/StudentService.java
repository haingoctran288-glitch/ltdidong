package com.unistudent.api.service;

import com.unistudent.api.dto.StudentResponse;
import com.unistudent.api.dto.StudentUpdateRequest;
import com.unistudent.api.entity.Department;
import com.unistudent.api.entity.Student;
import com.unistudent.api.entity.User;
import com.unistudent.api.entity.UserStatus;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.DepartmentRepository;
import com.unistudent.api.repository.StudentRepository;
import com.unistudent.api.repository.UserRepository;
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

    public StudentService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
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
        String code = req.getCode().trim();
        String email = req.getEmail().trim();

        if (userRepository.existsByCodeIgnoreCaseAndIdNot(code, user.getId())) {
            throw new AuthException(HttpStatus.CONFLICT, "CODE_EXISTS", "MSSV đã tồn tại");
        }
        if (userRepository.existsByEmailIgnoreCaseAndIdNot(email, user.getId())) {
            throw new AuthException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "Email đã được sử dụng");
        }

        Department dept = null;
        if (req.getDepartmentId() != null) {
            dept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));
        }

        user.setCode(code);
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPhone(req.getPhone() != null ? req.getPhone().trim() : null);
        user.setStatus(parseStatus(req.getStatus()));
        user.setUpdatedAt(Instant.now());
        userRepository.saveAndFlush(user);

        student.setStudentClass(req.getStudentClass() != null ? req.getStudentClass().trim() : null);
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
        userRepository.delete(student.getUser());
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
        res.setStudentClass(s.getStudentClass());
        if (s.getDepartment() != null) {
            res.setDepartmentId(s.getDepartment().getId());
            res.setDepartmentName(s.getDepartment().getName());
        }
        return res;
    }
}
