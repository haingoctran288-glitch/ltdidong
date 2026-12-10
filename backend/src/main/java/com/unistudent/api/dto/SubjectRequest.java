package com.unistudent.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class SubjectRequest {

    @NotBlank(message = "Vui lòng nhập mã môn học")
    private String code;

    @NotBlank(message = "Vui lòng nhập tên môn học")
    private String name;

    @NotNull(message = "Vui lòng nhập số tín chỉ")
    @Min(value = 1, message = "Số tín chỉ từ 1 đến 10")
    @Max(value = 10, message = "Số tín chỉ từ 1 đến 10")
    private Integer credits;

    @NotNull(message = "Vui lòng chọn Khoa phụ trách")
    private Long departmentId;

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getCredits() { return credits; }
    public void setCredits(Integer credits) { this.credits = credits; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
}
