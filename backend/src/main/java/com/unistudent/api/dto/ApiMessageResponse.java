package com.unistudent.api.dto;

public class ApiMessageResponse {
    private String message;
    private String code;

    public ApiMessageResponse() {}

    public ApiMessageResponse(String message) {
        this.message = message;
    }

    public ApiMessageResponse(String message, String code) {
        this.message = message;
        this.code = code;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
}
