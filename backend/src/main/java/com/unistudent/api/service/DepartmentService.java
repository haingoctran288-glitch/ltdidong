package com.unistudent.api.service;

import com.unistudent.api.dto.DepartmentDetailResponse;
import com.unistudent.api.dto.DepartmentRequest;
import com.unistudent.api.dto.DepartmentResponse;
import com.unistudent.api.dto.LecturerResponse;
import com.unistudent.api.dto.StudentResponse;
import com.unistudent.api.entity.Department;
import com.unistudent.api.entity.Lecturer;
import com.unistudent.api.entity.Student;
import com.unistudent.api.entity.UserStatus;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.DepartmentRepository;
import com.unistudent.api.repository.LecturerRepository;
import com.unistudent.api.repository.StudentRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final LecturerRepository lecturerRepository;
    private final StudentRepository studentRepository;

    public DepartmentService(
            DepartmentRepository departmentRepository,
            LecturerRepository lecturerRepository,
            StudentRepository studentRepository) {
        this.departmentRepository = departmentRepository;
        this.lecturerRepository = lecturerRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAllByOrderByIdAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DepartmentDetailResponse getDepartmentDetail(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));

        DepartmentDetailResponse detail = new DepartmentDetailResponse();
        DepartmentResponse base = toResponse(dept);
        detail.setId(base.getId());
        detail.setCode(base.getCode());
        detail.setName(base.getName());
        detail.setHeadLecturerId(base.getHeadLecturerId());
        detail.setHeadLecturerName(base.getHeadLecturerName());
        detail.setTeacherCount(base.getTeacherCount());
        detail.setStudentCount(base.getStudentCount());
        detail.setStatus(base.getStatus());

        List<LecturerResponse> teachers = lecturerRepository.findByDepartmentIdOrderByIdAsc(id)
                .stream()
                .map(LecturerService::toResponse)
                .toList();
        List<StudentResponse> students = studentRepository.findByDepartmentIdOrderByIdAsc(id)
                .stream()
                .map(StudentService::toResponse)
                .toList();

        detail.setTeachers(teachers);
        detail.setStudents(students);
        return detail;
    }

    @Transactional
    public DepartmentResponse createDepartment(DepartmentRequest req) {
        String code = req.getCode().trim().toUpperCase();
        String name = req.getName().trim();
        if (departmentRepository.existsByCodeIgnoreCase(code)) {
            throw new AuthException(HttpStatus.CONFLICT, "DEPT_CODE_EXISTS", "Mã Khoa / Viện đã tồn tại");
        }

        Department dept = new Department();
        dept.setCode(code);
        dept.setName(name);
        dept.setStatus("inactive".equalsIgnoreCase(req.getStatus()) ? "inactive" : "active");
        dept.setCreatedAt(Instant.now());
        dept.setUpdatedAt(Instant.now());
        dept = departmentRepository.saveAndFlush(dept);

        if (req.getHeadLecturerId() != null) {
            assignHeadLecturerInternal(dept, req.getHeadLecturerId());
        }
        return toResponse(dept);
    }

    @Transactional
    public DepartmentResponse updateDepartment(Long id, DepartmentRequest req) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));

        String code = req.getCode().trim().toUpperCase();
        if (departmentRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new AuthException(HttpStatus.CONFLICT, "DEPT_CODE_EXISTS", "Mã Khoa / Viện đã tồn tại");
        }

        dept.setCode(code);
        dept.setName(req.getName().trim());
        dept.setStatus("inactive".equalsIgnoreCase(req.getStatus()) ? "inactive" : "active");
        dept.setUpdatedAt(Instant.now());
        departmentRepository.saveAndFlush(dept);

        assignHeadLecturerInternal(dept, req.getHeadLecturerId());
        return toResponse(dept);
    }

    @Transactional
    public void deleteDepartment(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));

        // Hạ chức trưởng khoa cũ nếu có và gỡ liên kết
        if (dept.getHeadLecturerId() != null) {
            lecturerRepository.findById(dept.getHeadLecturerId()).ifPresent(l -> {
                l.setPosition("Giảng viên");
                lecturerRepository.save(l);
            });
            dept.setHeadLecturerId(null);
            departmentRepository.saveAndFlush(dept);
        }

        // Gỡ department_id trên lecturers & students thuộc khoa này
        List<Lecturer> deptLecturers = lecturerRepository.findByDepartmentIdOrderByIdAsc(id);
        for (Lecturer l : deptLecturers) {
            l.setDepartment(null);
            l.setPosition("Giảng viên");
        }
        lecturerRepository.saveAllAndFlush(deptLecturers);

        List<Student> deptStudents = studentRepository.findByDepartmentIdOrderByIdAsc(id);
        for (Student s : deptStudents) {
            s.setDepartment(null);
        }
        studentRepository.saveAllAndFlush(deptStudents);

        try {
            departmentRepository.delete(dept);
            departmentRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new AuthException(
                    HttpStatus.CONFLICT,
                    "DEPT_IN_USE",
                    "Không thể xóa Khoa đang có môn học, lớp học phần hoặc lịch học liên kết"
            );
        }
    }

    private void assignHeadLecturerInternal(Department dept, Long newHeadLecturerId) {
        Long oldHeadId = dept.getHeadLecturerId();
        if (oldHeadId != null && !oldHeadId.equals(newHeadLecturerId)) {
            lecturerRepository.findById(oldHeadId).ifPresent(oldHead -> {
                oldHead.setPosition("Giảng viên");
                lecturerRepository.save(oldHead);
            });
            dept.setHeadLecturerId(null);
            departmentRepository.saveAndFlush(dept);
        }

        if (newHeadLecturerId == null) {
            if (oldHeadId != null) {
                dept.setHeadLecturerId(null);
                departmentRepository.saveAndFlush(dept);
            }
            return;
        }

        Lecturer newHead = lecturerRepository.findWithDetailsById(newHeadLecturerId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "LECTURER_NOT_FOUND", "Không tìm thấy giảng viên được chọn"));

        if (newHead.getUser() == null || newHead.getUser().getStatus() != UserStatus.active) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "LECTURER_NOT_ACTIVE", "Chỉ giảng viên đang hoạt động mới có thể giữ chức Trưởng khoa");
        }

        // Nếu giảng viên này đang là Trưởng khoa của 1 khoa khác, gỡ khoa cũ trước để không đụng UNIQUE
        departmentRepository.findByHeadLecturerId(newHead.getId()).ifPresent(otherDept -> {
            if (!otherDept.getId().equals(dept.getId())) {
                otherDept.setHeadLecturerId(null);
                departmentRepository.saveAndFlush(otherDept);
            }
        });

        // Hạ chức nếu có giảng viên khác trong khoa đang mang position Trưởng khoa
        lecturerRepository.findFirstByDepartmentIdAndPosition(dept.getId(), "Trưởng khoa").ifPresent(existingDean -> {
            if (!existingDean.getId().equals(newHead.getId())) {
                existingDean.setPosition("Giảng viên");
                lecturerRepository.saveAndFlush(existingDean);
            }
        });

        newHead.setDepartment(dept);
        newHead.setPosition("Trưởng khoa");
        lecturerRepository.saveAndFlush(newHead);

        dept.setHeadLecturerId(newHead.getId());
        dept.setUpdatedAt(Instant.now());
        departmentRepository.saveAndFlush(dept);
    }

    private DepartmentResponse toResponse(Department d) {
        DepartmentResponse res = new DepartmentResponse();
        res.setId(d.getId());
        res.setCode(d.getCode());
        res.setName(d.getName());
        res.setHeadLecturerId(d.getHeadLecturerId());
        if (d.getHeadLecturerId() != null) {
            lecturerRepository.findWithDetailsById(d.getHeadLecturerId()).ifPresent(l -> {
                if (l.getUser() != null) {
                    res.setHeadLecturerName(l.getUser().getFullName());
                }
            });
        }
        res.setTeacherCount(lecturerRepository.countByDepartmentId(d.getId()));
        res.setStudentCount(studentRepository.countByDepartmentId(d.getId()));
        res.setStatus(d.getStatus());
        return res;
    }
}
