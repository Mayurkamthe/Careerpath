package com.mk.careerpath.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mk.careerpath.entity.Career;
import com.mk.careerpath.entity.LearningPath;
import com.mk.careerpath.entity.Student;
import com.mk.careerpath.repository.LearningPathRepository;
import com.mk.careerpath.service.ai.SkillGapResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
public class SkillGapService {

    @Autowired
    private LearningPathRepository learningPathRepo;

    @Autowired
    private OpenRouterService openRouterService;

    private final ObjectMapper mapper = new ObjectMapper();

    public LearningPath generateLearningPath(Student student, Career targetCareer) {
        LearningPath path = learningPathRepo.findByStudentAndTargetCareer(student, targetCareer)
                .orElse(new LearningPath());

        path.setStudent(student);
        path.setTargetCareer(targetCareer);
        path.setGeneratedAt(LocalDateTime.now());

        String studentData = buildStudentSkillsSummary(student);
        String requiredSkills = targetCareer.getRequiredSkills() != null ? targetCareer.getRequiredSkills() : "";

        try {
            SkillGapResult result = openRouterService.analyzeSkillGap(studentData, targetCareer.getName(), requiredSkills);
            
            path.setStrongSkills(String.join(", ", result.strongSkills() != null ? result.strongSkills() : java.util.Collections.emptyList()));
            path.setWeakSkills(String.join(", ", result.weakSkills() != null ? result.weakSkills() : java.util.Collections.emptyList()));
            path.setMissingSkills(String.join(", ", result.missingSkills() != null ? result.missingSkills() : java.util.Collections.emptyList()));
            path.setInitialReadiness(result.readinessPercentage() != null ? result.readinessPercentage() : 0);
            path.setProgressPercentage(0);

            // Store recommended steps as a JSON sequence
            Map<String, Object> sequence = Map.of(
                    "courses", result.recommendedCourses() != null ? result.recommendedCourses() : java.util.Collections.emptyList(),
                    "certifications", result.recommendedCertifications() != null ? result.recommendedCertifications() : java.util.Collections.emptyList(),
                    "projects", result.recommendedProjects() != null ? result.recommendedProjects() : java.util.Collections.emptyList()
            );
            path.setLearningSequenceJson(mapper.writeValueAsString(sequence));

        } catch (Exception e) {
            path.setMissingSkills("Error analyzing skills: " + e.getMessage());
            path.setLearningSequenceJson("{}");
        }

        return learningPathRepo.save(path);
    }

    public Optional<LearningPath> getLearningPath(Student student, Career career) {
        return learningPathRepo.findByStudentAndTargetCareer(student, career);
    }

    public LearningPath saveLearningPath(LearningPath path) {
        return learningPathRepo.save(path);
    }

    private String buildStudentSkillsSummary(Student s) {
        StringBuilder sb = new StringBuilder();
        sb.append("Skills: ").append(s.getSkills()).append("\n");
        sb.append("Soft Skills: ").append(s.getSoftSkills()).append("\n");
        sb.append("Certifications: ").append(s.getCertifications()).append("\n");
        sb.append("Projects: ").append(s.getProjects()).append("\n");
        sb.append("Overall Academic %: ").append(s.getOverallPercentage()).append("\n");
        return sb.toString();
    }
}
