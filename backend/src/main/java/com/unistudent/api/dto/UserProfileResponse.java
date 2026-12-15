package com.unistudent.api.dto;

public class UserProfileResponse {
    private Long id;
    private String code;
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private String status;
    private String position;
    private Long departmentId;
    private String departmentName;
    private String studentClass;
    private Long administrativeClassId;
    private String administrativeClassCode;
    private String administrativeClassName;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getStudentClass() { return studentClass; }
    public void setStudentClass(String studentClass) { this.studentClass = studentClass; }

    public Long getAdministrativeClassId() { return administrativeClassId; }
    public void setAdministrativeClassId(Long administrativeClassId) { this.administrativeClassId = administrativeClassId; }

    public String getAdministrativeClassCode() { return administrativeClassCode; }
    public void setAdministrativeClassCode(String administrativeClassCode) { this.administrativeClassCode = administrativeClassCode; }

    public String getAdministrativeClassName() { return administrativeClassName; }
    public void setAdministrativeClassName(String administrativeClassName) { this.administrativeClassName = administrativeClassName; }
}
