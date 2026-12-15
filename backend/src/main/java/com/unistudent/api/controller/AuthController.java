package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.LoginRequest;
import com.unistudent.api.dto.LoginResponse;
import com.unistudent.api.dto.RegisterRequest;
import com.unistudent.api.dto.UserProfileResponse;
import com.unistudent.api.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiMessageResponse> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ApiMessageResponse(
                "Đăng ký thành công! Tài khoản đang ở trạng thái Chờ duyệt, vui lòng đợi Quản trị viên phê duyệt để đăng nhập.",
                "REGISTER_PENDING"
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> me(Authentication authentication) {
        return ResponseEntity.ok(authService.getCurrentProfile(authentication.getName()));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiMessageResponse> logout() {
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok(new ApiMessageResponse("Đăng xuất thành công", "LOGOUT_OK"));
    }
}
