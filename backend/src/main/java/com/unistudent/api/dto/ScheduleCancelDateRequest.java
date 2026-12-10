package com.unistudent.api.dto;

public class ScheduleCancelDateRequest {
    private String canceledDate;
    private String reason;

    public String getCanceledDate() { return canceledDate; }
    public void setCanceledDate(String canceledDate) { this.canceledDate = canceledDate; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
