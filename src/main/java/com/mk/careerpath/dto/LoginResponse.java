package com.mk.careerpath.dto;

public record LoginResponse(
        String token,
        String role,
        Long userId,
        String fullName,
        String email
) {}
