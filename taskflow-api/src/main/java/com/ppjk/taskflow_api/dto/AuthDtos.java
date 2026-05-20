package com.ppjk.taskflow_api.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.List;

public class AuthDtos {
    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}
    public record TokenResponse(String accessToken, String refreshToken, String tokenType, long expiresIn, UserInfo user) {}
    public record RefreshTokenResponse(String accessToken, String refreshToken, String tokenType, long expiresIn) {}
    public record RefreshRequest(@NotBlank String refreshToken) {}
    public record UserInfo(String id, String username, String email, List<String> roles) {}
}
