package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.CourseClassDetailResponse;
import com.unistudent.api.dto.CourseClassRequest;
import com.unistudent.api.dto.CourseClassResponse;
import com.unistudent.api.service.CourseClassService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/course-classes")
public class AdminCourseClassController {

    private final CourseClassService courseClassService;

    public AdminCourseClassController(CourseClassService courseClassService) {
        this.courseClassService = courseClassService;
    }

    @GetMapping
    public ResponseEntity<List<CourseClassResponse>> list() {
        return ResponseEntity.ok(courseClassService.getAllCourseClasses());
    }

    @GetMapping("/conflicts")
    public ResponseEntity<Map<Long, String>> getConflicts(
            @RequestParam Long subjectId,
            @RequestParam(defaultValue = "HK1-2026") String semester,
            @RequestParam(required = false) Long excludeCourseClassId
    ) {
        return ResponseEntity.ok(
                courseClassService.getSubjectStudentConflicts(subjectId, semester, excludeCourseClassId)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseClassDetailResponse> detail(@PathVariable Long id) {
        return ResponseEntity.ok(courseClassService.getCourseClassDetail(id));
    }

    @PostMapping
    public ResponseEntity<CourseClassResponse> create(@Valid @RequestBody CourseClassRequest req) {
        return ResponseEntity.ok(courseClassService.createCourseClass(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CourseClassResponse> update(@PathVariable Long id, @Valid @RequestBody CourseClassRequest req) {
        return ResponseEntity.ok(courseClassService.updateCourseClass(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        courseClassService.deleteCourseClass(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa lớp học phần thành công", "DELETED"));
    }
}
