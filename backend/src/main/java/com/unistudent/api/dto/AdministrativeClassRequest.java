package com.unistudent.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AdministrativeClassRequest {

    @NotBlank(message = "Vui lòng nhập mã lớp hành chính")
    private String code;

    @NotBlank(message = "Vui lòng nhập tên lớp hành chính")
    private String name;

    private String academicYear;

    @NotNull(message = "Vui lòng chọn Khoa / Viện")
    private Long departmentId;

    private Long advisorLecturerId;

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public Long getAdvisorLecturerId() { return advisorLecturerId; }
    public void setAdvisorLecturerId(Long advisorLecturerId) { this.advisorLecturerId = advisorLecturerId; }
}
