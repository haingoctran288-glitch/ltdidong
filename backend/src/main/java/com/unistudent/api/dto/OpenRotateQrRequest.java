package com.unistudent.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class OpenRotateQrRequest {

    @NotNull(message = "Thiếu mã lớp học phần")
    private Long courseClassId;

    private Long scheduleId;

    @NotBlank(message = "Thiếu ngày buổi học")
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
    private Boolean active = true;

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

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
