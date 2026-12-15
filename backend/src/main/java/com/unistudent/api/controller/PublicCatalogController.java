package com.unistudent.api.controller;

import com.unistudent.api.dto.AdministrativeClassResponse;
import com.unistudent.api.dto.DepartmentResponse;
import com.unistudent.api.service.AdministrativeClassService;
import com.unistudent.api.service.DepartmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicCatalogController {

    private final DepartmentService departmentService;
    private final AdministrativeClassService administrativeClassService;

    public PublicCatalogController(
            DepartmentService departmentService,
            AdministrativeClassService administrativeClassService
    ) {
        this.departmentService = departmentService;
        this.administrativeClassService = administrativeClassService;
    }

    @GetMapping("/departments")
    public ResponseEntity<List<DepartmentResponse>> getDepartments() {
        return ResponseEntity.ok(departmentService.getAllDepartments());
    }

    @GetMapping("/administrative-classes")
    public ResponseEntity<List<AdministrativeClassResponse>> getAdministrativeClasses(
            @RequestParam(required = false) Long departmentId
    ) {
        return ResponseEntity.ok(administrativeClassService.getClasses(departmentId));
    }
}
