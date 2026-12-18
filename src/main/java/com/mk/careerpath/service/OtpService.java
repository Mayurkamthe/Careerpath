package com.mk.careerpath.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Service
public class OtpService {

    // Store email -> OTP. For production, use Redis or DB with TTL.
    private final Map<String, String> otpCache = new ConcurrentHashMap<>();

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void generateAndSendOtp(String email) {
        String otp = String.format("%06d", new Random().nextInt(999999));
        otpCache.put(email, otp);

        // Expire after 10 minutes
        Executors.newSingleThreadScheduledExecutor().schedule(() -> {
            otpCache.remove(email, otp);
        }, 10, TimeUnit.MINUTES);

        // Send Email
        try {
            if (mailSender != null) {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(email);
                message.setSubject("Your CareerPath Verification Code");
                message.setText("Your OTP for registration is: " + otp + "\nThis code will expire in 10 minutes.");
                mailSender.send(message);
                System.out.println("OTP sent to " + email + ": " + otp); // For debugging
            } else {
                // Fallback for dev if mail sender is not configured
                System.out.println("WARNING: MailSender not configured. OTP for " + email + " is: " + otp);
            }
        } catch (Exception e) {
            System.err.println("Failed to send email to " + email + ". OTP: " + otp);
            e.printStackTrace();
            // Still throwing exception might block user, so we just log it in dev
        }
    }

    public boolean verifyOtp(String email, String otp) {
        String storedOtp = otpCache.get(email);
        if (storedOtp != null && storedOtp.equals(otp)) {
            otpCache.remove(email);
            return true;
        }
        return false;
    }
}
