package com.mk.careerpath.controller.api;

import com.mk.careerpath.dto.ApiResponse;
import com.mk.careerpath.dto.AssessmentSubmitRequest;
import com.mk.careerpath.entity.*;
import com.mk.careerpath.repository.*;
import com.mk.careerpath.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import reactor.core.publisher.Flux;

import java.util.*;

/**
 * StudentApiController - REST API for student portal
 */
@RestController
@RequestMapping("/api/student")
public class StudentApiController {

    @Autowired private StudentService studentService;
    @Autowired private AssessmentService assessmentService;
    @Autowired private ChatService chatService;
    @Autowired private PDFService pdfService;
    @Autowired private UserService userService;
    @Autowired private CareerRepository careerRepo;
    @Autowired private CourseRepository courseRepo;
    @Autowired private JobRepository jobRepo;
    @Autowired private InternshipRepository internshipRepo;
    @Autowired private SkillGapService skillGapService;
    @Autowired private ResumeService resumeService;
    @Autowired private OpenRouterService openRouterService;
    @Autowired private InterviewService interviewService;

    // ── Helper ──────────────────────────────────────────────────────────
    private Student getStudent(Authentication auth) {
        Long userId = (Long) auth.getDetails();
        return studentService.findByUserId(userId).orElse(null);
    }

    // ── Dashboard ────────────────────────────────────────────────────────
    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard(Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Map<String, Object> data = new HashMap<>();
        data.put("student", student);
        data.put("assessments", assessmentService.getStudentAssessments(student));
        data.put("allComplete", assessmentService.allAssessmentsComplete(student));
        assessmentService.getAIReport(student).ifPresent(r -> data.put("report", r));
        data.put("careers", careerRepo.findByActive(true).stream().limit(4).toList());
        data.put("courses", courseRepo.findByActive(true).stream().limit(3).toList());
        data.put("jobs", jobRepo.findByActive(true).stream().limit(3).toList());
        data.put("internships", internshipRepo.findByActive(true).stream().limit(3).toList());

        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    // ── Profile ──────────────────────────────────────────────────────────
    @GetMapping("/profile")
    public ResponseEntity<?> profile(Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(student));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> saveProfile(@RequestBody Map<String, String> params, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        student.setDateOfBirth(params.get("dateOfBirth"));
        student.setGender(params.get("gender"));
        student.setAddress(params.get("address"));
        student.setCity(params.get("city"));
        student.setState(params.get("state"));
        student.setCurrentClass(params.get("currentClass"));
        student.setSchool(params.get("school"));
        student.setBoard(params.get("board"));
        parseDouble(params.get("mathMarks")).ifPresent(student::setMathMarks);
        parseDouble(params.get("scienceMarks")).ifPresent(student::setScienceMarks);
        parseDouble(params.get("englishMarks")).ifPresent(student::setEnglishMarks);
        parseDouble(params.get("overallPercentage")).ifPresent(student::setOverallPercentage);
        student.setSkills(params.get("skills"));
        student.setInterests(params.get("interests"));
        student.setHobbies(params.get("hobbies"));
        student.setCareerGoal(params.get("careerGoal"));
        
        // New Academic fields
        parseDouble(params.get("sscPercentage")).ifPresent(student::setSscPercentage);
        parseDouble(params.get("hscPercentage")).ifPresent(student::setHscPercentage);
        parseDouble(params.get("diplomaPercentage")).ifPresent(student::setDiplomaPercentage);
        parseDouble(params.get("degreePercentage")).ifPresent(student::setDegreePercentage);
        parseDouble(params.get("cgpa")).ifPresent(student::setCgpa);

        // New Profile fields
        student.setSoftSkills(params.get("softSkills"));
        student.setLanguages(params.get("languages"));
        student.setCertifications(params.get("certifications"));
        student.setProjects(params.get("projects"));
        student.setPreferredLocation(params.get("preferredLocation"));
        studentService.save(student);
        return ResponseEntity.ok(ApiResponse.ok("Profile saved successfully!", student));
    }

    @PostMapping("/profile/photo")
    public ResponseEntity<?> uploadPhoto(@RequestParam MultipartFile photo, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        try {
            String filename = studentService.uploadPhoto(photo);
            student.setProfilePhoto(filename);
            studentService.save(student);
            return ResponseEntity.ok(ApiResponse.ok("Photo uploaded", filename));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(ApiResponse.error("Photo upload failed: " + e.getMessage()));
        }
    }

    // ── Assessment ───────────────────────────────────────────────────────
    @GetMapping("/assessment/{type}")
    public ResponseEntity<?> assessmentQuestions(@PathVariable String type, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Map<String, Object> data = new HashMap<>();
        data.put("questions", assessmentService.getQuestions(type.toUpperCase()));
        data.put("type", type.toUpperCase());
        assessmentService.findByStudentAndType(student, type.toUpperCase())
                .ifPresent(a -> data.put("existingAssessment", a));

        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PostMapping("/assessment/submit")
    public ResponseEntity<?> submitAssessment(@RequestBody AssessmentSubmitRequest req, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        // Filter only question answers (q_ prefix)
        Map<String, String> answers = new HashMap<>();
        req.answers().forEach((k, v) -> { if (k.startsWith("q_")) answers.put(k, v); });

        assessmentService.saveAssessment(student, req.assessmentType(), answers);

        Map<String, Object> result = new HashMap<>();
        result.put("message", req.assessmentType() + " assessment submitted!");
        boolean allDone = assessmentService.allAssessmentsComplete(student);
        result.put("allComplete", allDone);
        if (allDone) {
            assessmentService.generateAIReport(student);
            result.put("info", "🎉 All assessments complete! AI career report generated.");
        }
        return ResponseEntity.ok(ApiResponse.ok("Submitted", result));
    }

    // ── AI Report ────────────────────────────────────────────────────────
    @GetMapping("/report")
    public ResponseEntity<?> report(Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(
                assessmentService.getAIReport(student).orElse(null)
        ));
    }

    @PostMapping("/report/generate")
    public ResponseEntity<?> generateReport(Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        AIReport report = assessmentService.generateAIReport(student);
        return ResponseEntity.ok(ApiResponse.ok("AI Career Report generated!", report));
    }

    @GetMapping("/report/download")
    public ResponseEntity<byte[]> downloadPDF(Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.badRequest().build();
        try {
            AIReport report = assessmentService.getAIReport(student).orElse(null);
            byte[] pdf = pdfService.generateReport(student, report);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=career-report.pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    // ── Skill Gap & Learning Path ────────────────────────────────────────
    @GetMapping("/skill-gap/{careerId}")
    public ResponseEntity<?> getSkillGap(@PathVariable Long careerId, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Career career = careerRepo.findById(careerId).orElse(null);
        if (career == null) return ResponseEntity.badRequest().body(ApiResponse.error("Career not found"));

        LearningPath path = skillGapService.getLearningPath(student, career).orElse(null);
        return ResponseEntity.ok(ApiResponse.ok(path));
    }

    @PostMapping("/skill-gap/{careerId}/generate")
    public ResponseEntity<?> generateSkillGap(@PathVariable Long careerId, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Career career = careerRepo.findById(careerId).orElse(null);
        if (career == null) return ResponseEntity.badRequest().body(ApiResponse.error("Career not found"));

        LearningPath path = skillGapService.generateLearningPath(student, career);
        return ResponseEntity.ok(ApiResponse.ok("Skill Gap Analysis generated!", path));
    }

    @PutMapping("/skill-gap/{careerId}/progress")
    public ResponseEntity<?> updateLearningProgress(@PathVariable Long careerId, @RequestBody Map<String, Integer> payload, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Career career = careerRepo.findById(careerId).orElse(null);
        if (career == null) return ResponseEntity.badRequest().body(ApiResponse.error("Career not found"));

        LearningPath path = skillGapService.getLearningPath(student, career).orElse(null);
        if (path == null) return ResponseEntity.badRequest().body(ApiResponse.error("Learning path not generated yet"));

        Integer progress = payload.get("progressPercentage");
        if (progress != null) {
            path.setProgressPercentage(Math.min(100, Math.max(0, progress)));
            skillGapService.saveLearningPath(path);
        }
        return ResponseEntity.ok(ApiResponse.ok("Progress updated", path));
    }

    // ── AI Chat ──────────────────────────────────────────────────────────
    @GetMapping("/chat/history")
    public ResponseEntity<?> chatHistory(Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(chatService.getChatHistory(student)));
    }

    @PostMapping("/chat/send")
    public ResponseEntity<?> sendChat(@RequestBody Map<String, String> body, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Not logged in"));
        String message = body.get("message");
        ChatHistory chat = chatService.sendMessage(student, message);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("response", chat.getAiResponse())));
    }

    @GetMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> streamChat(@RequestParam String message, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return Flux.just("⚠️ Not logged in");
        return chatService.streamMessage(student, message);
    }

    // ── Resume & ATS ─────────────────────────────────────────────────────
    @GetMapping("/resume/generate")
    public ResponseEntity<byte[]> generateResume(@RequestParam(required = false) String format, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).build();
        try {
            byte[] pdf = resumeService.generateResume(student, format);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + student.getUser().getFullName().replace(" ", "_") + "_Resume.pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdf);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/ats/analyze")
    public ResponseEntity<?> analyzeResume(@RequestParam("resume") MultipartFile resume, 
                                           @RequestParam("jobId") Long jobId, 
                                           Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Job job = jobRepo.findById(jobId).orElse(null);
        if (job == null) return ResponseEntity.badRequest().body(ApiResponse.error("Job not found"));

        try {
            String resumeText = resumeService.extractTextFromPDF(resume);
            var result = openRouterService.analyzeResume(resumeText, job.getDescription() + "\nRequired Skills: " + job.getRequiredSkills());
            return ResponseEntity.ok(ApiResponse.ok("ATS Analysis Complete", result));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Failed to analyze resume: " + e.getMessage()));
        }
    }

    @GetMapping("/ats/cover-letter")
    public ResponseEntity<?> generateCoverLetter(@RequestParam("jobId") Long jobId, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));

        Job job = jobRepo.findById(jobId).orElse(null);
        if (job == null) return ResponseEntity.badRequest().body(ApiResponse.error("Job not found"));

        // Build a brief string of student profile
        String profileInfo = "Skills: " + student.getSkills() + "\nProjects: " + student.getProjects() + 
                             "\nAcademics: " + student.getOverallPercentage() + "%";
                             
        String letter = openRouterService.generateCoverLetter(profileInfo, job.getDescription() + "\nRole: " + job.getTitle());
        return ResponseEntity.ok(ApiResponse.ok("Cover Letter Generated", Map.of("coverLetter", letter)));
    }

    // ── Mock Interviews ──────────────────────────────────────────────────
    @GetMapping("/interviews")
    public ResponseEntity<?> getInterviews(Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(interviewService.getStudentSessions(student)));
    }

    @PostMapping("/interviews/start")
    public ResponseEntity<?> startInterview(@RequestBody Map<String, String> payload, Authentication auth) {
        Student student = getStudent(auth);
        if (student == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        
        String targetRole = payload.getOrDefault("targetRole", "Software Engineer");
        String expLevel = payload.getOrDefault("experienceLevel", "Entry Level");
        String type = payload.getOrDefault("interviewType", "Technical");
        int count = Integer.parseInt(payload.getOrDefault("count", "5"));
        
        InterviewSession session = interviewService.startSession(student, targetRole, expLevel, type, count);
        return ResponseEntity.ok(ApiResponse.ok("Interview started", session));
    }

    @PostMapping("/interviews/{sessionId}/answer")
    public ResponseEntity<?> submitInterviewAnswer(@PathVariable Long sessionId, @RequestBody Map<String, Object> payload, Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        try {
            int qIndex = (Integer) payload.get("questionIndex");
            String answerText = (String) payload.get("answerText");
            InterviewSession session = interviewService.submitAnswer(sessionId, qIndex, answerText);
            return ResponseEntity.ok(ApiResponse.ok("Answer submitted", session));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/interviews/{sessionId}/complete")
    public ResponseEntity<?> completeInterview(@PathVariable Long sessionId, Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        try {
            InterviewSession session = interviewService.completeSession(sessionId);
            return ResponseEntity.ok(ApiResponse.ok("Interview completed", session));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/interviews/{sessionId}/audio")
    public ResponseEntity<?> uploadInterviewAudio(@PathVariable Long sessionId, @RequestParam("audio") MultipartFile audio, Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        try {
            InterviewSession session = interviewService.analyzeSpeech(sessionId, audio.getBytes());
            return ResponseEntity.ok(ApiResponse.ok("Audio processed", session));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    @PostMapping("/interviews/{sessionId}/video")
    public ResponseEntity<?> uploadInterviewVideo(@PathVariable Long sessionId, @RequestParam("video") MultipartFile video, Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        try {
            InterviewSession session = interviewService.analyzeNonVerbal(sessionId, video.getBytes());
            return ResponseEntity.ok(ApiResponse.ok("Video processed", session));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── Explore ──────────────────────────────────────────────────────────
    @GetMapping("/careers")
    public ResponseEntity<?> careers(Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(careerRepo.findByActive(true)));
    }

    @GetMapping("/courses")
    public ResponseEntity<?> courses(Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(courseRepo.findByActive(true)));
    }

    @GetMapping("/jobs")
    public ResponseEntity<?> jobs(Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(jobRepo.findByActive(true)));
    }

    @GetMapping("/internships")
    public ResponseEntity<?> internships(Authentication auth) {
        if (getStudent(auth) == null) return ResponseEntity.status(403).body(ApiResponse.error("Forbidden"));
        return ResponseEntity.ok(ApiResponse.ok(internshipRepo.findByActive(true)));
    }

    // ── Util ─────────────────────────────────────────────────────────────
    private Optional<Double> parseDouble(String val) {
        if (val == null || val.isBlank()) return Optional.empty();
        try { return Optional.of(Double.parseDouble(val)); }
        catch (NumberFormatException e) { return Optional.empty(); }
    }
}
