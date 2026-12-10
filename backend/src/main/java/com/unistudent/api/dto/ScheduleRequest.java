package com.unistudent.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ScheduleRequest {

    private Long courseClassId;

    @NotNull(message = "Vui lòng chọn môn học")
    private Long subjectId;

    @NotNull(message = "Vui lòng chọn Khoa / Viện")
    private Long departmentId;

    @NotNull(message = "Vui lòng chọn giảng viên")
    private Long lecturerId;

    private Long proctor2LecturerId;

    @NotBlank(message = "Vui lòng chọn loại lịch")
    private String type;

    @NotBlank(message = "Vui lòng chọn tòa nhà")
    private String building;

    @NotBlank(message = "Vui lòng chọn phòng")
    private String room;

    private Integer dayOfWeek;
    private Integer fromPeriod;
    private Integer toPeriod;

    @NotBlank(message = "Vui lòng nhập giờ bắt đầu")
    private String startTime;

    @NotBlank(message = "Vui lòng nhập giờ kết thúc")
    private String endTime;

    @NotBlank(message = "Vui lòng chọn ngày bắt đầu")
    private String startDate;

    @NotBlank(message = "Vui lòng chọn ngày kết thúc")
    private String endDate;

    private String examFormat;
    private Integer examDurationMinutes;
    private String status = "active";

    public Long getCourseClassId() { return courseClassId; }
    public void setCourseClassId(Long courseClassId) { this.courseClassId = courseClassId; }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public Long getLecturerId() { return lecturerId; }
    public void setLecturerId(Long lecturerId) { this.lecturerId = lecturerId; }

    public Long getProctor2LecturerId() { return proctor2LecturerId; }
    public void setProctor2LecturerId(Long proctor2LecturerId) { this.proctor2LecturerId = proctor2LecturerId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getBuilding() { return building; }
    public void setBuilding(String building) { this.building = building; }

    public String getRoom() { return room; }
    public void setRoom(String room) { this.room = room; }

    public Integer getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(Integer dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public Integer getFromPeriod() { return fromPeriod; }
    public void setFromPeriod(Integer fromPeriod) { this.fromPeriod = fromPeriod; }

    public Integer getToPeriod() { return toPeriod; }
    public void setToPeriod(Integer toPeriod) { this.toPeriod = toPeriod; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public String getExamFormat() { return examFormat; }
    public void setExamFormat(String examFormat) { this.examFormat = examFormat; }

    public Integer getExamDurationMinutes() { return examDurationMinutes; }
    public void setExamDurationMinutes(Integer examDurationMinutes) { this.examDurationMinutes = examDurationMinutes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
