package com.expense.smartexpense.service;
import org.springframework.security.core.context.SecurityContextHolder;
public final class CurrentUser {
    private CurrentUser(){}
    public static String email(){return SecurityContextHolder.getContext().getAuthentication().getName();}
}
