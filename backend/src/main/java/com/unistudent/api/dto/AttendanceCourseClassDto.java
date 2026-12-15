package com.unistudent.api.dto;

import java.util.List;

public class AttendanceCourseClassDto {
    private Long id;
    private String code;
    private String subjectName;
    private String departmentName;
    private String lecturerName;
    private List<StudentResponse> students;
    private List<AttendanceSessionDto> sessions;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getLecturerName() { return lecturerName; }
    public void setLecturerName(String lecturerName) { this.lecturerName = lecturerName; }

    public List<StudentResponse> getStudents() { return students; }
    public void setStudents(List<StudentResponse> students) { this.students = students; }

    public List<AttendanceSessionDto> getSessions() { return sessions; }
    public void setSessions(List<AttendanceSessionDto> sessions) { this.sessions = sessions; }
}
