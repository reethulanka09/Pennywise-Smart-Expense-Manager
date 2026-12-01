package com.expense.smartexpense.config;
import jakarta.servlet.http.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
import java.io.IOException;
@Component
public class UnauthorizedEntryPoint implements AuthenticationEntryPoint {
    @Override public void commence(HttpServletRequest request,HttpServletResponse response,AuthenticationException authException)throws IOException {
        response.setStatus(401);response.setContentType("application/json");response.getWriter().write("{\"error\":\"Please sign in to access this resource\"}");
    }
}
