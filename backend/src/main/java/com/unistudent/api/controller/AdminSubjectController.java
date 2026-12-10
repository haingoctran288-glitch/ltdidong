package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.SubjectRequest;
import com.unistudent.api.dto.SubjectResponse;
import com.unistudent.api.service.SubjectService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/subjects")
public class AdminSubjectController {

    private final SubjectService subjectService;

    public AdminSubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @GetMapping
    public ResponseEntity<List<SubjectResponse>> list(@RequestParam(required = false) Long departmentId) {
        return ResponseEntity.ok(subjectService.getSubjects(departmentId));
    }

    @PostMapping
    public ResponseEntity<SubjectResponse> create(@Valid @RequestBody SubjectRequest req) {
        return ResponseEntity.ok(subjectService.createSubject(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SubjectResponse> update(@PathVariable Long id, @Valid @RequestBody SubjectRequest req) {
        return ResponseEntity.ok(subjectService.updateSubject(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa môn học thành công", "DELETED"));
    }
}
