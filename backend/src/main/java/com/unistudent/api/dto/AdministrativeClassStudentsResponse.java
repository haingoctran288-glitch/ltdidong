package com.unistudent.api.dto;

import java.util.List;

public class AdministrativeClassStudentsResponse {
    private AdministrativeClassResponse classInfo;
    private List<StudentResponse> assignedStudents;
    private List<StudentResponse> availableStudents;

    public AdministrativeClassResponse getClassInfo() { return classInfo; }
    public void setClassInfo(AdministrativeClassResponse classInfo) { this.classInfo = classInfo; }

    public List<StudentResponse> getAssignedStudents() { return assignedStudents; }
    public void setAssignedStudents(List<StudentResponse> assignedStudents) { this.assignedStudents = assignedStudents; }

    public List<StudentResponse> getAvailableStudents() { return availableStudents; }
    public void setAvailableStudents(List<StudentResponse> availableStudents) { this.availableStudents = availableStudents; }
}
