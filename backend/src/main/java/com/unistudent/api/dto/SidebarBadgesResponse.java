package com.unistudent.api.dto;

public class SidebarBadgesResponse {
    private long pendingStudents;
    private long pendingLecturers;

    public SidebarBadgesResponse(long pendingStudents, long pendingLecturers) {
        this.pendingStudents = pendingStudents;
        this.pendingLecturers = pendingLecturers;
    }

    public long getPendingStudents() { return pendingStudents; }
    public void setPendingStudents(long pendingStudents) { this.pendingStudents = pendingStudents; }

    public long getPendingLecturers() { return pendingLecturers; }
    public void setPendingLecturers(long pendingLecturers) { this.pendingLecturers = pendingLecturers; }
}
