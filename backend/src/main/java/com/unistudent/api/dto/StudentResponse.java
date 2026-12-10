package com.unistudent.api.dto;

public class StudentResponse {
    private Long id;
    private Long userId;
    private String code;
    private String fullName;
    private String email;
    private String phone;
    private Long administrativeClassId;
    private String administrativeClassCode;
    private String administrativeClassName;
    private String studentClass;
    private Long departmentId;
    private String departmentName;
    private String status;
    private String avatarColor;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Long getAdministrativeClassId() { return administrativeClassId; }
    public void setAdministrativeClassId(Long administrativeClassId) { this.administrativeClassId = administrativeClassId; }

    public String getAdministrativeClassCode() { return administrativeClassCode; }
    public void setAdministrativeClassCode(String administrativeClassCode) { this.administrativeClassCode = administrativeClassCode; }

    public String getAdministrativeClassName() { return administrativeClassName; }
    public void setAdministrativeClassName(String administrativeClassName) { this.administrativeClassName = administrativeClassName; }

    public String getStudentClass() { return studentClass; }
    public void setStudentClass(String studentClass) { this.studentClass = studentClass; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAvatarColor() { return avatarColor; }
    public void setAvatarColor(String avatarColor) { this.avatarColor = avatarColor; }
}
