package com.unistudent.api.dto;

import java.util.List;
import java.util.Map;

public class ScheduleResponse {
    private Long id;
    private Long courseClassId;
    private String courseClassCode;
    private Long subjectId;
    private String subjectCode;
    private String subjectName;
    private Long departmentId;
    private String departmentName;
    private Long lecturerId;
    private String lecturerName;
    private Long proctor2LecturerId;
    private String proctor2LecturerName;
    private String type;
    private String building;
    private String room;
    private Integer dayOfWeek;
    private Integer fromPeriod;
    private Integer toPeriod;
    private String startTime;
    private String endTime;
    private String startDate;
    private String endDate;
    private String examFormat;
    private Integer examDurationMinutes;
    private String status;
    private List<String> canceledDates;
    private Map<String, String> canceledReasons;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getCourseClassId() { return courseClassId; }
    public void setCourseClassId(Long courseClassId) { this.courseClassId = courseClassId; }

    public String getCourseClassCode() { return courseClassCode; }
    public void setCourseClassCode(String courseClassCode) { this.courseClassCode = courseClassCode; }

    public Long getSubjectId() { return subjectId; }
    public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }

    public String getSubjectCode() { return subjectCode; }
    public void setSubjectCode(String subjectCode) { this.subjectCode = subjectCode; }

    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public Long getLecturerId() { return lecturerId; }
    public void setLecturerId(Long lecturerId) { this.lecturerId = lecturerId; }

    public String getLecturerName() { return lecturerName; }
    public void setLecturerName(String lecturerName) { this.lecturerName = lecturerName; }

    public Long getProctor2LecturerId() { return proctor2LecturerId; }
    public void setProctor2LecturerId(Long proctor2LecturerId) { this.proctor2LecturerId = proctor2LecturerId; }

    public String getProctor2LecturerName() { return proctor2LecturerName; }
    public void setProctor2LecturerName(String proctor2LecturerName) { this.proctor2LecturerName = proctor2LecturerName; }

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

    public List<String> getCanceledDates() { return canceledDates; }
    public void setCanceledDates(List<String> canceledDates) { this.canceledDates = canceledDates; }

    public Map<String, String> getCanceledReasons() { return canceledReasons; }
    public void setCanceledReasons(Map<String, String> canceledReasons) { this.canceledReasons = canceledReasons; }
}
