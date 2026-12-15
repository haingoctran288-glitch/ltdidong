package com.unistudent.api.controller;

import com.unistudent.api.service.StudentPortalService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentPortalController {

    private final StudentPortalService studentPortalService;

    public StudentPortalController(StudentPortalService studentPortalService) {
        this.studentPortalService = studentPortalService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard(Authentication authentication) {
        return ResponseEntity.ok(studentPortalService.getDashboard(authentication.getName()));
    }

    @GetMapping("/schedules")
    public ResponseEntity<List<Map<String, Object>>> getSchedules(Authentication authentication) {
        return ResponseEntity.ok(studentPortalService.getSchedules(authentication.getName()));
    }

    @PostMapping("/attendance/check-in")
    public ResponseEntity<Map<String, Object>> checkIn(
            Authentication authentication,
            @RequestBody Map<String, String> body
    ) {
        String qrToken = body != null ? body.get("qrToken") : null;
        return ResponseEntity.ok(studentPortalService.checkInByQr(authentication.getName(), qrToken));
    }
}
