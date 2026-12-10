package com.unistudent.api.dto;

import java.time.Instant;

public class AdministrativeClassResponse {
    private Long id;
    private String code;
    private String name;
    private String academicYear;
    private Long departmentId;
    private String departmentName;
    private Long advisorLecturerId;
    private String advisorLecturerName;
    private long studentCount;
    private Instant createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public Long getAdvisorLecturerId() { return advisorLecturerId; }
    public void setAdvisorLecturerId(Long advisorLecturerId) { this.advisorLecturerId = advisorLecturerId; }

    public String getAdvisorLecturerName() { return advisorLecturerName; }
    public void setAdvisorLecturerName(String advisorLecturerName) { this.advisorLecturerName = advisorLecturerName; }

    public long getStudentCount() { return studentCount; }
    public void setStudentCount(long studentCount) { this.studentCount = studentCount; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
