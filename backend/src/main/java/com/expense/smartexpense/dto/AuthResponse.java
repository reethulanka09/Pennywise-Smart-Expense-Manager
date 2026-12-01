package com.expense.smartexpense.dto;
public record AuthResponse(String token, String name, String email, boolean welcomeEmailSent) {}
