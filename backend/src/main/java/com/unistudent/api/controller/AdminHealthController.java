package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminHealthController {

    @GetMapping("/ping")
    public ResponseEntity<ApiMessageResponse> ping() {
        return ResponseEntity.ok(new ApiMessageResponse("Admin RBAC hoạt động bình thường", "OK"));
    }
}
