package com.mk.careerpath.controller.api;

import com.mk.careerpath.config.JwtUtil;
import com.mk.careerpath.dto.ApiResponse;
import com.mk.careerpath.dto.LoginRequest;
import com.mk.careerpath.dto.LoginResponse;
import com.mk.careerpath.entity.User;
import com.mk.careerpath.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * AuthApiController - JWT login endpoint
 */
@RestController
@RequestMapping("/api/auth")
public class AuthApiController {

    @Autowired private UserService userService;
    @Autowired private JwtUtil jwtUtil;

    /** POST /api/auth/login — authenticate and return JWT */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        Optional<User> userOpt = userService.login(req.username(), req.password());

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error("Invalid username or password."));
        }

        User user = userOpt.get();
        if (!user.isActive()) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Your account is inactive. Please contact admin."));
        }

        String token = jwtUtil.generateToken(user.getId(), user.getUsername(), user.getRole());

        return ResponseEntity.ok(ApiResponse.ok(new LoginResponse(
                token,
                user.getRole(),
                user.getId(),
                user.getFullName(),
                user.getEmail()
        )));
    }

    /** GET /api/auth/me — returns current user info from JWT */
    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).body(ApiResponse.error("Not authenticated"));
        Long userId = (Long) auth.getDetails();
        return userService.findById(userId)
                .map(u -> ResponseEntity.ok(ApiResponse.ok(new LoginResponse(
                        null, u.getRole(), u.getId(), u.getFullName(), u.getEmail()
                ))))
                .orElse(ResponseEntity.status(404).body(ApiResponse.error("User not found")));
    }

    @Autowired private com.mk.careerpath.service.OtpService otpService;
    @Autowired private com.mk.careerpath.service.StudentService studentService;

    @PostMapping("/register/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody java.util.Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email is required"));
        }
        
        // Check if user already exists
        if (userService.findByRole("STUDENT").stream().anyMatch(u -> email.equalsIgnoreCase(u.getEmail()) || email.equalsIgnoreCase(u.getUsername()))) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email is already registered"));
        }

        otpService.generateAndSendOtp(email);
        return ResponseEntity.ok(ApiResponse.ok("OTP sent to your email", null));
    }

    @PostMapping("/register/verify")
    public ResponseEntity<?> verifyAndRegister(@RequestBody java.util.Map<String, String> body) {
        String email = body.get("email");
        String otp = body.get("otp");
        String fullName = body.get("fullName");
        String password = body.get("password");

        if (email == null || otp == null || fullName == null || password == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("All fields are required"));
        }

        if (!otpService.verifyOtp(email, otp)) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Invalid or expired OTP"));
        }

        // Create User
        User user = new User(email, password, "STUDENT", fullName, email);
        user = userService.save(user);

        // Create linked Student profile
        com.mk.careerpath.entity.Student student = new com.mk.careerpath.entity.Student();
        student.setUser(user);
        studentService.save(student);

        return ResponseEntity.ok(ApiResponse.ok("Registration successful! You can now log in.", null));
    }
}
