package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.SidebarBadgesResponse;
import com.unistudent.api.service.LecturerService;
import com.unistudent.api.service.StudentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminHealthController {

    private final StudentService studentService;
    private final LecturerService lecturerService;

    public AdminHealthController(StudentService studentService, LecturerService lecturerService) {
        this.studentService = studentService;
        this.lecturerService = lecturerService;
    }

    @GetMapping("/ping")
    public ResponseEntity<ApiMessageResponse> ping() {
        return ResponseEntity.ok(new ApiMessageResponse("Admin RBAC hoạt động bình thường", "OK"));
    }

    @GetMapping("/badges")
    public ResponseEntity<SidebarBadgesResponse> badges() {
        return ResponseEntity.ok(new SidebarBadgesResponse(
                studentService.getPendingCount(),
                lecturerService.getPendingCount()
        ));
    }
}
