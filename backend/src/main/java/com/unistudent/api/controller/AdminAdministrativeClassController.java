package com.unistudent.api.controller;

import com.unistudent.api.dto.AdministrativeClassRequest;
import com.unistudent.api.dto.AdministrativeClassResponse;
import com.unistudent.api.dto.AdministrativeClassStudentsResponse;
import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.AssignStudentsRequest;
import com.unistudent.api.service.AdministrativeClassService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/administrative-classes")
public class AdminAdministrativeClassController {

    private final AdministrativeClassService classService;

    public AdminAdministrativeClassController(AdministrativeClassService classService) {
        this.classService = classService;
    }

    @GetMapping
    public ResponseEntity<List<AdministrativeClassResponse>> list(@RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(classService.getClasses(departmentId));
    }

    @PostMapping
    public ResponseEntity<AdministrativeClassResponse> create(@Valid @RequestBody AdministrativeClassRequest req) {
        return ResponseEntity.ok(classService.createClass(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdministrativeClassResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody AdministrativeClassRequest req) {
        return ResponseEntity.ok(classService.updateClass(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        classService.deleteClass(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa lớp hành chính thành công", "DELETED"));
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<AdministrativeClassStudentsResponse> getStudents(@PathVariable Long id) {
        return ResponseEntity.ok(classService.getClassStudents(id));
    }

    @PostMapping("/{id}/students")
    public ResponseEntity<AdministrativeClassStudentsResponse> assignStudents(
            @PathVariable Long id,
            @Valid @RequestBody AssignStudentsRequest req) {
        return ResponseEntity.ok(classService.assignStudents(id, req.getStudentIds()));
    }

    @DeleteMapping("/{id}/students/{studentId}")
    public ResponseEntity<AdministrativeClassStudentsResponse> removeStudent(
            @PathVariable Long id,
            @PathVariable Long studentId) {
        return ResponseEntity.ok(classService.removeStudent(id, studentId));
    }
}
