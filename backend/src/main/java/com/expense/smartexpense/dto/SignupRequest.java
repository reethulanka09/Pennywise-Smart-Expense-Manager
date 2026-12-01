package com.expense.smartexpense.dto;
import jakarta.validation.constraints.*;
public record SignupRequest(
    @NotBlank @Size(max=80) String name,
    @NotBlank @Email @Size(max=160) String email,
    @NotBlank @Size(min=8,max=72,message="Password must contain 8 to 72 characters") String password
) {}
