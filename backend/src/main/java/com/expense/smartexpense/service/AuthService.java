package com.expense.smartexpense.service;
import com.expense.smartexpense.dto.*;
import com.expense.smartexpense.entity.*;
import com.expense.smartexpense.repository.*;
import com.expense.smartexpense.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
@Service
public class AuthService {
    private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt; private final MailService mail;
    private final org.springframework.jdbc.core.JdbcTemplate jdbc;
    public AuthService(UserRepository users,PasswordEncoder encoder,JwtService jwt,MailService mail,org.springframework.jdbc.core.JdbcTemplate jdbc) {
        this.users=users;this.encoder=encoder;this.jwt=jwt;this.mail=mail;this.jdbc=jdbc;
    }
    @Transactional
    public AuthResponse signup(SignupRequest req) {
        String email=req.email().trim().toLowerCase();
        if(users.existsByEmailIgnoreCase(email)) throw new DuplicateResourceException("An account with this email already exists");
        AppUser user=new AppUser();user.setName(req.name().trim());user.setEmail(email);user.setPasswordHash(encoder.encode(req.password()));users.saveAndFlush(user);
        // Adopt existing pre-authentication development data for the first registered account only.
        Long userCount=users.count();
        if(userCount==1) {
            jdbc.update("UPDATE categories SET user_id=? WHERE user_id IS NULL",user.getId());
            jdbc.update("UPDATE expenses SET user_id=? WHERE user_id IS NULL",user.getId());
            jdbc.update("UPDATE budgets SET user_id=? WHERE user_id IS NULL",user.getId());
        }
        boolean sent=mail.sendWelcome(email,user.getName());
        return new AuthResponse(jwt.generate(email),user.getName(),email,sent);
    }
    public AuthResponse login(LoginRequest req) {
        String email=req.email().trim().toLowerCase();
        AppUser user=users.findByEmailIgnoreCase(email).orElseThrow(()->new InvalidCredentialsException("Invalid email or password"));
        if(!encoder.matches(req.password(),user.getPasswordHash())) throw new InvalidCredentialsException("Invalid email or password");
        return new AuthResponse(jwt.generate(email),user.getName(),email,false);
    }
}
