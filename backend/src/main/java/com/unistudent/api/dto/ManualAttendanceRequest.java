package com.unistudent.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ManualAttendanceRequest {

    @NotNull
    private Long courseClassId;

    private Long scheduleId;

    @NotBlank
    private String sessionDate;

    @NotNull
    private Integer fromPeriod;

    @NotNull
    private Integer toPeriod;

    @NotBlank
    private String startTime;

    @NotBlank
    private String endTime;

    private Boolean isMakeup = false;

    @NotNull
    private Long studentId;

    @NotBlank
    private String status; // "present" | "absent"

    public Long getCourseClassId() { return courseClassId; }
    public void setCourseClassId(Long courseClassId) { this.courseClassId = courseClassId; }

    public Long getScheduleId() { return scheduleId; }
    public void setScheduleId(Long scheduleId) { this.scheduleId = scheduleId; }

    public String getSessionDate() { return sessionDate; }
    public void setSessionDate(String sessionDate) { this.sessionDate = sessionDate; }

    public Integer getFromPeriod() { return fromPeriod; }
    public void setFromPeriod(Integer fromPeriod) { this.fromPeriod = fromPeriod; }

    public Integer getToPeriod() { return toPeriod; }
    public void setToPeriod(Integer toPeriod) { this.toPeriod = toPeriod; }

    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }

    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }

    public Boolean getIsMakeup() { return isMakeup; }
    public void setIsMakeup(Boolean isMakeup) { this.isMakeup = isMakeup; }

    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
