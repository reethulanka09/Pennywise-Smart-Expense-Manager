package com.expense.smartexpense.controller;
import com.expense.smartexpense.dto.*;
import com.expense.smartexpense.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    public AuthController(AuthService auth){this.auth=auth;}
    @PostMapping("/signup") @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse signup(@Valid @RequestBody SignupRequest req){return auth.signup(req);}
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req){return auth.login(req);}
}
