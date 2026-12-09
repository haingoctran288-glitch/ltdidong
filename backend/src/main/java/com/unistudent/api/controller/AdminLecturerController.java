package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.LecturerResponse;
import com.unistudent.api.dto.LecturerUpdateRequest;
import com.unistudent.api.service.LecturerService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/lecturers")
public class AdminLecturerController {

    private final LecturerService lecturerService;

    public AdminLecturerController(LecturerService lecturerService) {
        this.lecturerService = lecturerService;
    }

    @GetMapping
    public ResponseEntity<List<LecturerResponse>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(defaultValue = "false") boolean activeOnly) {
        return ResponseEntity.ok(lecturerService.getLecturers(status, departmentId, activeOnly));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LecturerResponse> update(@PathVariable Long id, @Valid @RequestBody LecturerUpdateRequest req) {
        return ResponseEntity.ok(lecturerService.updateLecturer(id, req));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<LecturerResponse> approve(@PathVariable Long id) {
        return ResponseEntity.ok(lecturerService.approveLecturer(id));
    }

    @PatchMapping("/{id}/toggle-lock")
    public ResponseEntity<LecturerResponse> toggleLock(@PathVariable Long id) {
        return ResponseEntity.ok(lecturerService.toggleLock(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        lecturerService.deleteLecturer(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa tài khoản giảng viên", "DELETED"));
    }
}
