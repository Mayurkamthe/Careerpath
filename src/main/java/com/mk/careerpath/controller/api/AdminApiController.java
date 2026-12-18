package com.mk.careerpath.controller.api;

import com.mk.careerpath.dto.ApiResponse;
import com.mk.careerpath.entity.*;
import com.mk.careerpath.repository.*;
import com.mk.careerpath.service.*;
import com.mk.careerpath.service.ai.GeneratedQuestion;
import com.mk.careerpath.service.ai.OpenRouterNotConfiguredException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * AdminApiController - REST API for admin portal
 */
@RestController
@RequestMapping("/api/admin")
public class AdminApiController {

    @Autowired private UserService userService;
    @Autowired private StudentService studentService;
    @Autowired private AssessmentService assessmentService;
    @Autowired private QuestionRepository questionRepo;
    @Autowired private CareerRepository careerRepo;
    @Autowired private CourseRepository courseRepo;
    @Autowired private JobRepository jobRepo;
    @Autowired private InternshipRepository internshipRepo;
    @Autowired private SystemSettingsRepository settingsRepo;
    @Autowired private AIReportRepository aiReportRepo;
    @Autowired private OpenRouterService openRouterService;

    // ── Dashboard ────────────────────────────────────────────────────────
    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard() {
        Map<String, Object> data = new HashMap<>();
        data.put("totalStudents", userService.countByRole("STUDENT"));
        data.put("totalParents", userService.countByRole("PARENT"));
        data.put("totalCounselors", userService.countByRole("COUNSELOR"));
        data.put("assessmentsCompleted", assessmentService.countCompletedAssessments());
        data.put("reportsGenerated", assessmentService.countReports());
        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    // ── Users ─────────────────────────────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<?> listUsers() {
        return ResponseEntity.ok(ApiResponse.ok(userService.findAll()));
    }

    @PostMapping("/users/save")
    public ResponseEntity<?> saveUser(@RequestBody Map<String, String> params) {
        User user = new User();
        if (params.containsKey("id") && !params.get("id").isBlank()) {
            user = userService.findById(Long.parseLong(params.get("id"))).orElse(new User());
        }
        user.setUsername(params.get("username"));
        if (params.get("password") != null && !params.get("password").isBlank())
            user.setPassword(params.get("password"));
        user.setRole(params.get("role"));
        user.setFullName(params.get("fullName"));
        user.setEmail(params.get("email"));
        user.setPhone(params.get("phone"));

        User saved = userService.save(user);
        if ("STUDENT".equals(user.getRole())) {
            studentService.findByUserId(saved.getId()).orElseGet(() -> {
                Student s = new Student();
                s.setUser(saved);
                return studentService.save(s);
            });
        }
        return ResponseEntity.ok(ApiResponse.ok("User saved successfully!", saved));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("User deleted.", null));
    }

    // ── Questions ─────────────────────────────────────────────────────────
    @GetMapping("/questions")
    public ResponseEntity<?> listQuestions() {
        return ResponseEntity.ok(ApiResponse.ok(questionRepo.findAll()));
    }

    @PostMapping("/questions/save")
    public ResponseEntity<?> saveQuestion(@RequestBody Map<String, String> params) {
        Question q = new Question();
        if (params.containsKey("id") && !params.get("id").isBlank()) {
            q = questionRepo.findById(Long.parseLong(params.get("id"))).orElse(new Question());
        }
        q.setQuestionType(params.get("questionType"));
        q.setCategory(params.get("category"));
        q.setQuestionText(params.get("questionText"));
        q.setOptionA(params.get("optionA"));
        q.setOptionB(params.get("optionB"));
        q.setOptionC(params.get("optionC"));
        q.setOptionD(params.get("optionD"));
        q.setCorrectAnswer(params.get("correctAnswer"));
        questionRepo.save(q);
        return ResponseEntity.ok(ApiResponse.ok("Question saved!", q));
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long id) {
        questionRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Question deleted.", null));
    }

    @PostMapping("/questions/ai-generate")
    public ResponseEntity<?> aiGenerate(@RequestParam String questionType,
                                         @RequestParam(required = false) String topic,
                                         @RequestParam(defaultValue = "5") int count) {
        count = Math.max(1, Math.min(20, count));
        try {
            List<GeneratedQuestion> generated = openRouterService.generateQuestions(questionType, topic, count);
            List<Question> saved = new ArrayList<>();
            for (GeneratedQuestion gq : generated) {
                Question q = new Question();
                q.setQuestionType(questionType);
                q.setCategory(topic); // Use topic as the category
                q.setQuestionText(gq.questionText() != null ? gq.questionText() : "");
                q.setOptionA(gq.optionA()); q.setOptionB(gq.optionB());
                q.setOptionC(gq.optionC()); q.setOptionD(gq.optionD());
                String ans = gq.correctAnswer();
                q.setCorrectAnswer(ans == null || "null".equalsIgnoreCase(ans) ? null : ans);
                q.setActive(true);
                if (!q.getQuestionText().isBlank()) saved.add(questionRepo.save(q));
            }
            Map<String, Object> r = new HashMap<>();
            r.put("count", saved.size());
            r.put("message", saved.size() + " questions generated and saved!");
            return ResponseEntity.ok(ApiResponse.ok("Generated", r));
        } catch (OpenRouterNotConfiguredException e) {
            return ResponseEntity.ok(ApiResponse.error("⚠️ " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.ok(ApiResponse.error("❌ Error: " + e.getMessage()));
        }
    }

    // ── Careers ───────────────────────────────────────────────────────────
    @GetMapping("/careers")
    public ResponseEntity<?> listCareers() {
        return ResponseEntity.ok(ApiResponse.ok(careerRepo.findAll()));
    }

    @PostMapping("/careers/save")
    public ResponseEntity<?> saveCareer(@RequestBody Map<String, String> p) {
        Career c = new Career();
        if (p.containsKey("id") && !p.get("id").isBlank())
            c = careerRepo.findById(Long.parseLong(p.get("id"))).orElse(new Career());
        c.setName(p.get("name")); c.setCategory(p.get("category"));
        c.setDescription(p.get("description")); c.setSalaryRange(p.get("salaryRange"));
        c.setRequiredSkills(p.get("requiredSkills")); c.setEducationRequired(p.get("educationRequired"));
        careerRepo.save(c);
        return ResponseEntity.ok(ApiResponse.ok("Career saved!", c));
    }

    @DeleteMapping("/careers/{id}")
    public ResponseEntity<?> deleteCareer(@PathVariable Long id) {
        careerRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Career deleted.", null));
    }

    // ── Courses ───────────────────────────────────────────────────────────
    @GetMapping("/courses")
    public ResponseEntity<?> listCourses() {
        return ResponseEntity.ok(ApiResponse.ok(courseRepo.findAll()));
    }

    @PostMapping("/courses/save")
    public ResponseEntity<?> saveCourse(@RequestBody Map<String, String> p) {
        Course c = new Course();
        if (p.containsKey("id") && !p.get("id").isBlank())
            c = courseRepo.findById(Long.parseLong(p.get("id"))).orElse(new Course());
        c.setTitle(p.get("title")); c.setProvider(p.get("provider")); c.setCategory(p.get("category"));
        c.setDescription(p.get("description")); c.setDuration(p.get("duration"));
        c.setPrice(p.get("price")); c.setUrl(p.get("url")); c.setLevel(p.get("level"));
        courseRepo.save(c);
        return ResponseEntity.ok(ApiResponse.ok("Course saved!", c));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        courseRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Course deleted.", null));
    }

    // ── Jobs ──────────────────────────────────────────────────────────────
    @GetMapping("/jobs")
    public ResponseEntity<?> listJobs() {
        return ResponseEntity.ok(ApiResponse.ok(jobRepo.findAll()));
    }

    @PostMapping("/jobs/save")
    public ResponseEntity<?> saveJob(@RequestBody Map<String, String> p) {
        Job j = new Job();
        if (p.containsKey("id") && !p.get("id").isBlank())
            j = jobRepo.findById(Long.parseLong(p.get("id"))).orElse(new Job());
        j.setTitle(p.get("title")); j.setCompany(p.get("company")); j.setLocation(p.get("location"));
        j.setType(p.get("type")); j.setDescription(p.get("description")); j.setSalaryRange(p.get("salaryRange"));
        j.setRequiredSkills(p.get("requiredSkills")); j.setExperience(p.get("experience"));
        jobRepo.save(j);
        return ResponseEntity.ok(ApiResponse.ok("Job saved!", j));
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<?> deleteJob(@PathVariable Long id) {
        jobRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Job deleted.", null));
    }

    // ── Internships ───────────────────────────────────────────────────────
    @GetMapping("/internships")
    public ResponseEntity<?> listInternships() {
        return ResponseEntity.ok(ApiResponse.ok(internshipRepo.findAll()));
    }

    @PostMapping("/internships/save")
    public ResponseEntity<?> saveInternship(@RequestBody Map<String, String> p) {
        Internship i = new Internship();
        if (p.containsKey("id") && !p.get("id").isBlank())
            i = internshipRepo.findById(Long.parseLong(p.get("id"))).orElse(new Internship());
        i.setTitle(p.get("title")); i.setCompany(p.get("company")); i.setLocation(p.get("location"));
        i.setDuration(p.get("duration")); i.setStipend(p.get("stipend"));
        i.setDescription(p.get("description")); i.setRequiredSkills(p.get("requiredSkills")); i.setDomain(p.get("domain"));
        internshipRepo.save(i);
        return ResponseEntity.ok(ApiResponse.ok("Internship saved!", i));
    }

    @DeleteMapping("/internships/{id}")
    public ResponseEntity<?> deleteInternship(@PathVariable Long id) {
        internshipRepo.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Internship deleted.", null));
    }

    // ── Settings ──────────────────────────────────────────────────────────
    @GetMapping("/settings")
    public ResponseEntity<?> listSettings() {
        return ResponseEntity.ok(ApiResponse.ok(settingsRepo.findAll()));
    }

    @PutMapping("/settings")
    public ResponseEntity<?> saveSettings(@RequestBody Map<String, String> params) {
        params.forEach((key, value) -> {
            if (key.startsWith("setting_")) {
                String settingKey = key.substring(8);
                settingsRepo.findBySettingKey(settingKey).ifPresent(s -> {
                    s.setSettingValue(value);
                    settingsRepo.save(s);
                });
            }
        });
        return ResponseEntity.ok(ApiResponse.ok("Settings updated!", null));
    }

    // ── Reports ───────────────────────────────────────────────────────────
    @GetMapping("/reports")
    public ResponseEntity<?> listReports() {
        Map<String, Object> data = new HashMap<>();
        data.put("reports", aiReportRepo.findAll());
        data.put("students", studentService.findAll());
        return ResponseEntity.ok(ApiResponse.ok(data));
    }
}
