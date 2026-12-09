package com.unistudent.api.dto;

public class DepartmentResponse {
    private Long id;
    private String code;
    private String name;
    private Long headLecturerId;
    private String headLecturerName;
    private long teacherCount;
    private long studentCount;
    private String status;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Long getHeadLecturerId() { return headLecturerId; }
    public void setHeadLecturerId(Long headLecturerId) { this.headLecturerId = headLecturerId; }

    public String getHeadLecturerName() { return headLecturerName; }
    public void setHeadLecturerName(String headLecturerName) { this.headLecturerName = headLecturerName; }

    public long getTeacherCount() { return teacherCount; }
    public void setTeacherCount(long teacherCount) { this.teacherCount = teacherCount; }

    public long getStudentCount() { return studentCount; }
    public void setStudentCount(long studentCount) { this.studentCount = studentCount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
