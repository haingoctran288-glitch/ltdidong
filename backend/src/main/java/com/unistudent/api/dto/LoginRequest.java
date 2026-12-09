package com.unistudent.api.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "Vui lòng nhập email hoặc mã tài khoản")
    @JsonAlias({"email", "code", "username"})
    private String identifier;

    @NotBlank(message = "Vui lòng nhập mật khẩu")
    private String password;

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
