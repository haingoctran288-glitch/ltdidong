package com.unistudent.api.dto;

import jakarta.validation.constraints.NotBlank;

public class DepartmentRequest {

    @NotBlank(message = "Vui lòng nhập mã Khoa / Viện")
    private String code;

    @NotBlank(message = "Vui lòng nhập tên Khoa / Viện")
    private String name;

    private Long headLecturerId;

    private String status = "active";

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getHeadLecturerId() { return headLecturerId; }
    public void setHeadLecturerId(Long headLecturerId) { this.headLecturerId = headLecturerId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
