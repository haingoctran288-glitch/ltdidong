package com.unistudent.api.service;

import com.unistudent.api.dto.LoginRequest;
import com.unistudent.api.dto.LoginResponse;
import com.unistudent.api.dto.RegisterRequest;
import com.unistudent.api.dto.UserProfileResponse;
import com.unistudent.api.entity.*;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.AdministrativeClassRepository;
import com.unistudent.api.repository.DepartmentRepository;
import com.unistudent.api.repository.LecturerRepository;
import com.unistudent.api.repository.StudentRepository;
import com.unistudent.api.repository.UserRepository;
import com.unistudent.api.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final LecturerRepository lecturerRepository;
    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final AdministrativeClassRepository administrativeClassRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            LecturerRepository lecturerRepository,
            StudentRepository studentRepository,
            DepartmentRepository departmentRepository,
            AdministrativeClassRepository administrativeClassRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.lecturerRepository = lecturerRepository;
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.administrativeClassRepository = administrativeClassRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String identifier = request.getIdentifier().trim();
        User user = userRepository.findByEmailIgnoreCaseOrCodeIgnoreCase(identifier, identifier)
                .orElseThrow(() -> new AuthException(
                        HttpStatus.UNAUTHORIZED,
                        "INVALID_CREDENTIALS",
                        "Email/Mã tài khoản hoặc mật khẩu không chính xác"
                ));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new AuthException(
                    HttpStatus.UNAUTHORIZED,
                    "INVALID_CREDENTIALS",
                    "Email/Mã tài khoản hoặc mật khẩu không chính xác"
            );
        }

        if (user.getStatus() == UserStatus.pending) {
            throw new AuthException(
                    HttpStatus.FORBIDDEN,
                    "ACCOUNT_PENDING",
                    "Tài khoản của bạn đang chờ Quản trị viên phê duyệt"
            );
        }

        if (user.getStatus() == UserStatus.locked) {
            throw new AuthException(
                    HttpStatus.FORBIDDEN,
                    "ACCOUNT_LOCKED",
                    "Tài khoản của bạn đã bị tạm khóa"
            );
        }

        String token = jwtService.generateToken(user);
        UserProfileResponse profile = buildProfile(user);
        return new LoginResponse(token, jwtService.getExpirationMs(), profile);
    }

    @Transactional
    public void register(RegisterRequest request) {
        String fullName = request.getFullName().trim();
        String code = request.getCode().trim().toUpperCase();
        String phone = request.getPhone().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "PASSWORD_MISMATCH",
                    "Mật khẩu xác nhận không khớp"
            );
        }

        if (userRepository.findByCodeIgnoreCase(code).isPresent()) {
            throw new AuthException(
                    HttpStatus.CONFLICT,
                    "DUPLICATE_CODE",
                    "Mã số sinh viên (MSSV) này đã được đăng ký"
            );
        }

        if (userRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new AuthException(
                    HttpStatus.CONFLICT,
                    "DUPLICATE_EMAIL",
                    "Email này đã được sử dụng"
            );
        }

        if (userRepository.existsByPhone(phone)) {
            throw new AuthException(
                    HttpStatus.CONFLICT,
                    "DUPLICATE_PHONE",
                    "Số điện thoại này đã được đăng ký"
            );
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new AuthException(
                        HttpStatus.BAD_REQUEST,
                        "DEPARTMENT_NOT_FOUND",
                        "Khoa / Viện không tồn tại"
                ));

        AdministrativeClass adminClass = null;
        if (request.getAdministrativeClassId() != null) {
            adminClass = administrativeClassRepository.findById(request.getAdministrativeClassId())
                    .orElseThrow(() -> new AuthException(
                            HttpStatus.BAD_REQUEST,
                            "CLASS_NOT_FOUND",
                            "Lớp hành chính không tồn tại"
                    ));
            if (adminClass.getDepartment() != null
                    && !adminClass.getDepartment().getId().equals(department.getId())) {
                throw new AuthException(
                        HttpStatus.BAD_REQUEST,
                        "CLASS_DEPARTMENT_MISMATCH",
                        "Lớp hành chính không thuộc Khoa / Viện đã chọn"
                );
            }
        }

        Instant now = Instant.now();
        User user = new User();
        user.setCode(code);
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(UserRole.STUDENT);
        user.setStatus(UserStatus.pending);
        user.setAvatarColor("#2563eb");
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        User savedUser = userRepository.save(user);

        Student student = new Student();
        student.setUser(savedUser);
        student.setDepartment(department);
        student.setAdministrativeClass(adminClass);
        studentRepository.save(student);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getCurrentProfile(String emailOrCode) {
        User user = userRepository.findByEmailIgnoreCaseOrCodeIgnoreCase(emailOrCode, emailOrCode)
                .orElseThrow(() -> new AuthException(
                        HttpStatus.UNAUTHORIZED,
                        "USER_NOT_FOUND",
                        "Không tìm thấy thông tin người dùng"
                ));
        return buildProfile(user);
    }

    private UserProfileResponse buildProfile(User user) {
        UserProfileResponse dto = new UserProfileResponse();
        dto.setId(user.getId());
        dto.setCode(user.getCode());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole().name());
        dto.setStatus(user.getStatus().name());

        if (user.getRole() == UserRole.LECTURER) {
            lecturerRepository.findByUserId(user.getId()).ifPresent(lecturer -> {
                dto.setPosition(lecturer.getPosition());
                if (lecturer.getDepartment() != null) {
                    dto.setDepartmentId(lecturer.getDepartment().getId());
                    dto.setDepartmentName(lecturer.getDepartment().getName());
                }
            });
        } else if (user.getRole() == UserRole.STUDENT) {
            studentRepository.findByUserId(user.getId()).ifPresent(student -> {
                if (student.getAdministrativeClass() != null) {
                    dto.setAdministrativeClassId(student.getAdministrativeClass().getId());
                    dto.setAdministrativeClassCode(student.getAdministrativeClass().getCode());
                    dto.setAdministrativeClassName(student.getAdministrativeClass().getName());
                    dto.setStudentClass(student.getAdministrativeClass().getCode());
                }
                if (student.getDepartment() != null) {
                    dto.setDepartmentId(student.getDepartment().getId());
                    dto.setDepartmentName(student.getDepartment().getName());
                }
            });
        } else if (user.getRole() == UserRole.ADMIN) {
            dto.setPosition("Quản trị viên");
            dto.setDepartmentName("Toàn hệ thống");
        }

        return dto;
    }
}
