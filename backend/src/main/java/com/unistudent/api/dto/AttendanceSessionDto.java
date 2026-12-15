package com.unistudent.api.dto;

import java.util.Map;

public class AttendanceSessionDto {
    private Long id;
    private String sessionKey;
    private Long courseClassId;
    private Long scheduleId;
    private String sessionDate;
    private Integer fromPeriod;
    private Integer toPeriod;
    private String startTime;
    private String endTime;
    private Boolean isMakeup;
    private String room;
    private String building;
    private String qrToken;
    private Boolean qrActive;
    private String qrExpiresAt;
    private String timeStatus;
    private int presentCount;
    private Map<Long, String> records;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSessionKey() { return sessionKey; }
    public void setSessionKey(String sessionKey) { this.sessionKey = sessionKey; }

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

    public String getRoom() { return room; }
    public void setRoom(String room) { this.room = room; }

    public String getBuilding() { return building; }
    public void setBuilding(String building) { this.building = building; }

    public String getQrToken() { return qrToken; }
    public void setQrToken(String qrToken) { this.qrToken = qrToken; }

    public Boolean getQrActive() { return qrActive; }
    public void setQrActive(Boolean qrActive) { this.qrActive = qrActive; }

    public String getQrExpiresAt() { return qrExpiresAt; }
    public void setQrExpiresAt(String qrExpiresAt) { this.qrExpiresAt = qrExpiresAt; }

    public String getTimeStatus() { return timeStatus; }
    public void setTimeStatus(String timeStatus) { this.timeStatus = timeStatus; }

    public int getPresentCount() { return presentCount; }
    public void setPresentCount(int presentCount) { this.presentCount = presentCount; }

    public Map<Long, String> getRecords() { return records; }
    public void setRecords(Map<Long, String> records) { this.records = records; }
}
