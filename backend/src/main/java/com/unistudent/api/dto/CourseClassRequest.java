package com.unistudent.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class CourseClassRequest {

    @NotBlank(message = "Vui lòng nhập mã lớp học phần")
    private String code;

    @NotNull(message = "Vui lòng chọn môn học")
    private Long subjectId;

    @NotNull(message = "Vui lòng chọn Khoa / Viện")
    private Long departmentId;

    @NotNull(message = "Vui lòng chọn giảng viên phụ trách")
    private Long lecturerId;

    private String semester = "HK1-2026";

    @NotEmpty(message = "Vui lòng chọn ít nhất 1 sinh viên vào lớp học phần")
    private List<Long> studentIds;

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public Long getLecturerId() { return lecturerId; }
    public void setLecturerId(Long lecturerId) { this.lecturerId = lecturerId; }

    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }

    public List<Long> getStudentIds() { return studentIds; }
    public void setStudentIds(List<Long> studentIds) { this.studentIds = studentIds; }
}
