package com.unistudent.api.dto;

import java.util.List;

public class AttendanceOverviewResponse {
    private String todayIso;
    private String todayFormatted;
    private List<AttendanceCourseClassDto> courseClasses;

    public String getTodayIso() { return todayIso; }
    public void setTodayIso(String todayIso) { this.todayIso = todayIso; }

    public String getTodayFormatted() { return todayFormatted; }
    public void setTodayFormatted(String todayFormatted) { this.todayFormatted = todayFormatted; }

    public List<AttendanceCourseClassDto> getCourseClasses() { return courseClasses; }
    public void setCourseClasses(List<AttendanceCourseClassDto> courseClasses) { this.courseClasses = courseClasses; }
}
