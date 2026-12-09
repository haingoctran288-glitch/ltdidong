package com.unistudent.api.dto;

import java.util.List;

public class DepartmentDetailResponse extends DepartmentResponse {
    private List<LecturerResponse> teachers;
    private List<StudentResponse> students;

    public List<LecturerResponse> getTeachers() { return teachers; }
    public void setTeachers(List<LecturerResponse> teachers) { this.teachers = teachers; }

    public List<StudentResponse> getStudents() { return students; }
    public void setStudents(List<StudentResponse> students) { this.students = students; }
}
