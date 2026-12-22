package com.unistudent.api.dto;

public class SidebarBadgesResponse {
    private long pendingStudents;
    private long pendingLecturers;
    private long pendingLostFound;
    private long pendingMarket;
    private long totalMarket;

    public SidebarBadgesResponse(
            long pendingStudents,
            long pendingLecturers,
            long pendingLostFound,
            long pendingMarket,
            long totalMarket
    ) {
        this.pendingStudents = pendingStudents;
        this.pendingLecturers = pendingLecturers;
        this.pendingLostFound = pendingLostFound;
        this.pendingMarket = pendingMarket;
        this.totalMarket = totalMarket;
    }

    public long getPendingStudents() { return pendingStudents; }
    public void setPendingStudents(long pendingStudents) { this.pendingStudents = pendingStudents; }

    public long getPendingLecturers() { return pendingLecturers; }
    public void setPendingLecturers(long pendingLecturers) { this.pendingLecturers = pendingLecturers; }

    public long getPendingLostFound() { return pendingLostFound; }
    public void setPendingLostFound(long pendingLostFound) { this.pendingLostFound = pendingLostFound; }

    public long getPendingMarket() { return pendingMarket; }
    public void setPendingMarket(long pendingMarket) { this.pendingMarket = pendingMarket; }

    public long getTotalMarket() { return totalMarket; }
    public void setTotalMarket(long totalMarket) { this.totalMarket = totalMarket; }
}
