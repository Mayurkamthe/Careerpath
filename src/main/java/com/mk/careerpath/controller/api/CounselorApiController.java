package com.mk.careerpath.controller.api;

import com.mk.careerpath.dto.ApiResponse;
import com.mk.careerpath.entity.*;
import com.mk.careerpath.repository.CounselorNoteRepository;
import com.mk.careerpath.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * CounselorApiController - REST API for counselor portal
 */
@RestController
@RequestMapping("/api/counselor")
public class CounselorApiController {

    @Autowired private StudentService studentService;
    @Autowired private AssessmentService assessmentService;
    @Autowired private CounselorNoteRepository noteRepo;
    @Autowired private PDFService pdfService;
    @Autowired private UserService userService;

    private User getCounselor(Authentication auth) {
        Long userId = (Long) auth.getDetails();
        return userService.findById(userId).orElse(null);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(Authentication auth) {
        User counselor = getCounselor(auth);
        if (counselor == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        var students = studentService.findByCounselorId(counselor.getId());
        Map<String, Object> data = new HashMap<>();
        data.put("counselor", counselor);
        data.put("students", students);
        data.put("totalStudents", students.size());
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/students")
    public ResponseEntity<?> students(Authentication auth) {
        User counselor = getCounselor(auth);
        if (counselor == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(studentService.findByCounselorId(counselor.getId())));
    }

    @GetMapping("/student/{id}")
    public ResponseEntity<?> studentDetail(@PathVariable Long id, Authentication auth) {
        if (getCounselor(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Student student = studentService.findById(id).orElse(null);
        if (student == null) return ResponseEntity.status(404).body(ApiResponse.error("Student not found"));

        Map<String, Object> data = new HashMap<>();
        data.put("student", student);
        data.put("assessments", assessmentService.getStudentAssessments(student));
        assessmentService.getAIReport(student).ifPresent(r -> data.put("report", r));
        data.put("notes", noteRepo.findByStudentIdOrderByCreatedAtDesc(id));
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping("/note")
    public ResponseEntity<?> addNote(@RequestBody Map<String, String> body, Authentication auth) {
        User counselor = getCounselor(auth);
        if (counselor == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        CounselorNote note = new CounselorNote();
        note.setCounselorId(counselor.getId());
        note.setStudentId(Long.parseLong(body.get("studentId")));
        note.setNoteText(body.get("noteText"));
        noteRepo.save(note);
        return ResponseEntity.ok(ApiResponse.ok("Note added successfully!", note));
    }

    @GetMapping("/student/{id}/report")
    public ResponseEntity<byte[]> downloadReport(@PathVariable Long id, Authentication auth) {
        if (getCounselor(auth) == null) return ResponseEntity.badRequest().build();
        try {
            Student student = studentService.findById(id).orElseThrow();
            AIReport report = assessmentService.getAIReport(student).orElse(null);
            byte[] pdf = pdfService.generateReport(student, report);
            return ResponseEntity.ok()
                    .header("Content-Disposition", "attachment; filename=student-report-" + id + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
