package com.unistudent.api.service;

import com.unistudent.api.dto.LecturerResponse;
import com.unistudent.api.dto.LecturerUpdateRequest;
import com.unistudent.api.entity.Department;
import com.unistudent.api.entity.Lecturer;
import com.unistudent.api.entity.User;
import com.unistudent.api.entity.UserStatus;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.DepartmentRepository;
import com.unistudent.api.repository.LecturerRepository;
import com.unistudent.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class LecturerService {

    private final LecturerRepository lecturerRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;

    public LecturerService(
            LecturerRepository lecturerRepository,
            UserRepository userRepository,
            DepartmentRepository departmentRepository) {
        this.lecturerRepository = lecturerRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public List<LecturerResponse> getLecturers(String status, Long departmentId, boolean activeOnly) {
        return lecturerRepository.findAllByOrderByIdAsc()
                .stream()
                .filter(l -> {
                    User u = l.getUser();
                    if (u == null) return false;
                    if (activeOnly && u.getStatus() != UserStatus.active) return false;
                    if (status != null && !status.isBlank() && !"all".equalsIgnoreCase(status)) {
                        if (!u.getStatus().name().equalsIgnoreCase(status)) return false;
                    }
                    if (departmentId != null) {
                        if (l.getDepartment() == null || !departmentId.equals(l.getDepartment().getId())) return false;
                    }
                    return true;
                })
                .map(LecturerService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public long getPendingCount() {
        return lecturerRepository.countByUserStatus(UserStatus.pending);
    }

    @Transactional
    public LecturerResponse updateLecturer(Long lecturerId, LecturerUpdateRequest req) {
        Lecturer lecturer = lecturerRepository.findWithDetailsById(lecturerId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "LECTURER_NOT_FOUND", "Không tìm thấy giảng viên"));

        User user = lecturer.getUser();
        String code = req.getCode().trim();
        String email = req.getEmail().trim();

        if (userRepository.existsByCodeIgnoreCaseAndIdNot(code, user.getId())) {
            throw new AuthException(HttpStatus.CONFLICT, "CODE_EXISTS", "Mã giảng viên đã tồn tại");
        }
        if (userRepository.existsByEmailIgnoreCaseAndIdNot(email, user.getId())) {
            throw new AuthException(HttpStatus.CONFLICT, "EMAIL_EXISTS", "Email đã được sử dụng");
        }

        UserStatus desiredStatus = parseStatus(req.getStatus());
        String desiredPosition = "Trưởng khoa".equals(req.getPosition()) ? "Trưởng khoa" : "Giảng viên";

        if ("Trưởng khoa".equals(desiredPosition) && desiredStatus != UserStatus.active) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "DEAN_MUST_BE_ACTIVE", "Chỉ giảng viên Đang hoạt động mới có thể giữ chức Trưởng khoa");
        }

        Department targetDept = null;
        if (req.getDepartmentId() != null) {
            targetDept = departmentRepository.findById(req.getDepartmentId())
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));
        }

        if ("Trưởng khoa".equals(desiredPosition) && targetDept == null) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "DEAN_NEEDS_DEPT", "Trưởng khoa phải thuộc một Khoa / Viện cụ thể");
        }

        Department oldDept = lecturer.getDepartment();
        boolean wasDean = "Trưởng khoa".equals(lecturer.getPosition());

        // Nếu trước đó là Trưởng khoa ở khoa cũ và nay đổi khoa hoặc hạ chức / khóa -> gỡ khỏi head_lecturer_id khoa cũ
        if (wasDean && oldDept != null && (!"Trưởng khoa".equals(desiredPosition) || targetDept == null || !oldDept.getId().equals(targetDept.getId()))) {
            if (lecturer.getId().equals(oldDept.getHeadLecturerId())) {
                oldDept.setHeadLecturerId(null);
                oldDept.setUpdatedAt(Instant.now());
                departmentRepository.saveAndFlush(oldDept);
            }
        }

        // Nếu bổ nhiệm làm Trưởng khoa ở targetDept -> hạ chức Trưởng khoa cũ của targetDept (nếu có)
        if ("Trưởng khoa".equals(desiredPosition) && targetDept != null) {
            Long oldHeadId = targetDept.getHeadLecturerId();
            if (oldHeadId != null && !oldHeadId.equals(lecturer.getId())) {
                lecturerRepository.findById(oldHeadId).ifPresent(oldHead -> {
                    oldHead.setPosition("Giảng viên");
                    lecturerRepository.saveAndFlush(oldHead);
                });
                targetDept.setHeadLecturerId(null);
                departmentRepository.saveAndFlush(targetDept);
            }

            // Đảm bảo không còn lecturer nào khác trong targetDept mang position Trưởng khoa
            lecturerRepository.findFirstByDepartmentIdAndPosition(targetDept.getId(), "Trưởng khoa").ifPresent(existingDean -> {
                if (!existingDean.getId().equals(lecturer.getId())) {
                    existingDean.setPosition("Giảng viên");
                    lecturerRepository.saveAndFlush(existingDean);
                }
            });
        }

        user.setCode(code);
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPhone(req.getPhone() != null ? req.getPhone().trim() : null);
        user.setStatus(desiredStatus);
        user.setAvatarColor("Trưởng khoa".equals(desiredPosition) ? "#1e293b" : "#f59e0b");
        user.setUpdatedAt(Instant.now());
        userRepository.saveAndFlush(user);

        lecturer.setDepartment(targetDept);
        lecturer.setPosition(desiredPosition);
        lecturerRepository.saveAndFlush(lecturer);

        if ("Trưởng khoa".equals(desiredPosition) && targetDept != null) {
            targetDept.setHeadLecturerId(lecturer.getId());
            targetDept.setUpdatedAt(Instant.now());
            departmentRepository.saveAndFlush(targetDept);
        }

        return toResponse(lecturer);
    }

    @Transactional
    public LecturerResponse approveLecturer(Long lecturerId) {
        Lecturer lecturer = lecturerRepository.findWithDetailsById(lecturerId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "LECTURER_NOT_FOUND", "Không tìm thấy giảng viên"));
        User user = lecturer.getUser();
        user.setStatus(UserStatus.active);
        user.setUpdatedAt(Instant.now());
        userRepository.saveAndFlush(user);
        return toResponse(lecturer);
    }

    @Transactional
    public LecturerResponse toggleLock(Long lecturerId) {
        Lecturer lecturer = lecturerRepository.findWithDetailsById(lecturerId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "LECTURER_NOT_FOUND", "Không tìm thấy giảng viên"));
        User user = lecturer.getUser();
        if (user.getStatus() == UserStatus.locked) {
            user.setStatus(UserStatus.active);
        } else {
            user.setStatus(UserStatus.locked);
            // Nếu đang là Trưởng khoa mà bị khóa -> hạ chức và gỡ khỏi khoa
            if ("Trưởng khoa".equals(lecturer.getPosition())) {
                lecturer.setPosition("Giảng viên");
                Department dept = lecturer.getDepartment();
                if (dept != null && lecturer.getId().equals(dept.getHeadLecturerId())) {
                    dept.setHeadLecturerId(null);
                    dept.setUpdatedAt(Instant.now());
                    departmentRepository.saveAndFlush(dept);
                }
                lecturerRepository.saveAndFlush(lecturer);
            }
        }
        user.setUpdatedAt(Instant.now());
        userRepository.saveAndFlush(user);
        return toResponse(lecturer);
    }

    @Transactional
    public void deleteLecturer(Long lecturerId) {
        Lecturer lecturer = lecturerRepository.findWithDetailsById(lecturerId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "LECTURER_NOT_FOUND", "Không tìm thấy giảng viên"));

        departmentRepository.findByHeadLecturerId(lecturer.getId()).ifPresent(dept -> {
            dept.setHeadLecturerId(null);
            dept.setUpdatedAt(Instant.now());
            departmentRepository.saveAndFlush(dept);
        });

        userRepository.delete(lecturer.getUser());
    }

    private UserStatus parseStatus(String raw) {
        if ("locked".equalsIgnoreCase(raw)) return UserStatus.locked;
        if ("pending".equalsIgnoreCase(raw)) return UserStatus.pending;
        return UserStatus.active;
    }

    public static LecturerResponse toResponse(Lecturer l) {
        LecturerResponse res = new LecturerResponse();
        User u = l.getUser();
        res.setId(l.getId());
        if (u != null) {
            res.setUserId(u.getId());
            res.setCode(u.getCode());
            res.setFullName(u.getFullName());
            res.setEmail(u.getEmail());
            res.setPhone(u.getPhone());
            res.setStatus(u.getStatus().name());
            res.setAvatarColor(u.getAvatarColor());
        }
        res.setPosition(l.getPosition());
        if (l.getDepartment() != null) {
            res.setDepartmentId(l.getDepartment().getId());
            res.setDepartmentName(l.getDepartment().getName());
        }
        return res;
    }
}
