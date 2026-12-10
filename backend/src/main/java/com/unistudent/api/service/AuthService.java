package com.unistudent.api.service;

import com.unistudent.api.dto.LoginRequest;
import com.unistudent.api.dto.LoginResponse;
import com.unistudent.api.dto.UserProfileResponse;
import com.unistudent.api.entity.*;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.LecturerRepository;
import com.unistudent.api.repository.StudentRepository;
import com.unistudent.api.repository.UserRepository;
import com.unistudent.api.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final LecturerRepository lecturerRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            LecturerRepository lecturerRepository,
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.lecturerRepository = lecturerRepository;
        this.studentRepository = studentRepository;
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
