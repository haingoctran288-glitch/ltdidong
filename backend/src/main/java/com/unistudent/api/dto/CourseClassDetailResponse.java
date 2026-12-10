package com.unistudent.api.dto;

import java.util.List;

public class CourseClassDetailResponse extends CourseClassResponse {
    private List<StudentResponse> students;

    public List<StudentResponse> getStudents() { return students; }
    public void setStudents(List<StudentResponse> students) { this.students = students; }
}
