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
import java.util.List;
import java.util.Map;

/**
 * ParentApiController - REST API for parent portal
 */
@RestController
@RequestMapping("/api/parent")
public class ParentApiController {

    @Autowired private StudentService studentService;
    @Autowired private AssessmentService assessmentService;
    @Autowired private CounselorNoteRepository noteRepo;
    @Autowired private PDFService pdfService;
    @Autowired private UserService userService;

    private User getParent(Authentication auth) {
        Long userId = (Long) auth.getDetails();
        return userService.findById(userId).orElse(null);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(Authentication auth) {
        User parent = getParent(auth);
        if (parent == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        List<Student> children = studentService.findByParentId(parent.getId());
        Map<String, Object> data = new HashMap<>();
        data.put("parent", parent);
        data.put("children", children);

        if (!children.isEmpty()) {
            Student child = children.get(0);
            data.put("student", child);
            data.put("assessments", assessmentService.getStudentAssessments(child));
            assessmentService.getAIReport(child).ifPresent(r -> data.put("report", r));
            data.put("notes", noteRepo.findByStudentIdOrderByCreatedAtDesc(child.getId()));
        }
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/student/{id}")
    public ResponseEntity<?> studentProgress(@PathVariable Long id, Authentication auth) {
        if (getParent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Student student = studentService.findById(id).orElse(null);
        if (student == null) return ResponseEntity.status(404).body(ApiResponse.error("Student not found"));

        Map<String, Object> data = new HashMap<>();
        data.put("student", student);
        data.put("assessments", assessmentService.getStudentAssessments(student));
        assessmentService.getAIReport(student).ifPresent(r -> data.put("report", r));
        data.put("notes", noteRepo.findByStudentIdOrderByCreatedAtDesc(id));
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @GetMapping("/student/{id}/report")
    public ResponseEntity<byte[]> downloadReport(@PathVariable Long id, Authentication auth) {
        if (getParent(auth) == null) return ResponseEntity.badRequest().build();
        try {
            Student student = studentService.findById(id).orElseThrow();
            AIReport report = assessmentService.getAIReport(student).orElse(null);
            byte[] pdf = pdfService.generateReport(student, report);
            return ResponseEntity.ok()
                    .header("Content-Disposition", "attachment; filename=career-report.pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
