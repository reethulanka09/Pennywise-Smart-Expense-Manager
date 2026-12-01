package com.expense.smartexpense.service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
@Service
public class MailService {
    private static final Logger log=LoggerFactory.getLogger(MailService.class);
    private final JavaMailSender sender;
    @Value("${app.mail.from:}") private String from;
    public MailService(JavaMailSender sender){this.sender=sender;}
    public boolean sendWelcome(String email,String name) {
        if(from==null || from.isBlank()){log.warn("Welcome email not sent: configure MAIL_FROM and SMTP environment variables.");return false;}
        try {
            SimpleMailMessage message=new SimpleMailMessage();
            message.setFrom(from); message.setTo(email); message.setSubject("Welcome to Pennywise");
            message.setText("Hi "+name+",\n\nYour Pennywise account has been created successfully.\nYou can now sign in and manage your own expenses, categories and monthly budgets.\n\nYour financial data is private to your account.\n\nThanks,\nPennywise Team");
            sender.send(message); return true;
        } catch(Exception ex) {
        log.error("Welcome email failed. Check sender, recipient and SMTP settings.", ex);
        return false;
    }
    }
}
