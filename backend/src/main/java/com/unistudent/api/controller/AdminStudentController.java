package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.StudentResponse;
import com.unistudent.api.dto.StudentUpdateRequest;
import com.unistudent.api.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/students")
public class AdminStudentController {

    private final StudentService studentService;

    public AdminStudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    public ResponseEntity<List<StudentResponse>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(studentService.getStudents(status, departmentId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentResponse> update(@PathVariable Long id, @Valid @RequestBody StudentUpdateRequest req) {
        return ResponseEntity.ok(studentService.updateStudent(id, req));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<StudentResponse> approve(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.approveStudent(id));
    }

    @PatchMapping("/{id}/toggle-lock")
    public ResponseEntity<StudentResponse> toggleLock(@PathVariable Long id) {
        return ResponseEntity.ok(studentService.toggleLock(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa tài khoản sinh viên", "DELETED"));
    }
}
