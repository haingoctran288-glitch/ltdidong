package com.unistudent.api.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public class AssignStudentsRequest {

    @NotEmpty(message = "Vui lòng chọn ít nhất một sinh viên")
    private List<Long> studentIds;

    public List<Long> getStudentIds() { return studentIds; }
    public void setStudentIds(List<Long> studentIds) { this.studentIds = studentIds; }
}
