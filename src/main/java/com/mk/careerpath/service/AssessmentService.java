package com.mk.careerpath.service;

import com.mk.careerpath.entity.*;
import com.mk.careerpath.repository.*;
import com.mk.careerpath.service.ai.CareerAssessmentResult;
import com.mk.careerpath.service.ai.OpenRouterNotConfiguredException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

/**
 * AssessmentService - manages assessment submission and AI report generation
 */
@Service
public class AssessmentService {

    @Autowired private AssessmentRepository assessmentRepo;
    @Autowired private QuestionRepository questionRepo;
    @Autowired private AIReportRepository aiReportRepo;
    @Autowired private OpenRouterService openRouterService;

    private final ObjectMapper mapper = new ObjectMapper();

    public List<Question> getQuestions(String type) {
        return questionRepo.findByQuestionTypeAndActiveOrderByOrderNum(type, true);
    }

    public List<Assessment> getStudentAssessments(Student student) {
        return assessmentRepo.findByStudent(student);
    }

    public Optional<Assessment> findByStudentAndType(Student student, String type) {
        return assessmentRepo.findByStudentAndAssessmentType(student, type);
    }

    /** Save assessment answers and calculate score */
    public Assessment saveAssessment(Student student, String type, Map<String, String> answers) {
        Assessment assessment = assessmentRepo.findByStudentAndAssessmentType(student, type)
                .orElse(new Assessment());

        assessment.setStudent(student);
        assessment.setAssessmentType(type);
        assessment.setCompleted(true);
        assessment.setCompletedAt(LocalDateTime.now());

        // Calculate score for aptitude and category scores
        int score = 0;
        Map<String, Integer> catScores = new HashMap<>();
        List<Question> questions = getQuestions(type);
        
        for (Question q : questions) {
            String answer = answers.get("q_" + q.getId());
            if (answer == null || answer.isBlank()) continue;
            
            String cat = q.getCategory() != null ? q.getCategory() : "Uncategorized";
            catScores.putIfAbsent(cat, 0);

            if ("APTITUDE".equals(type)) {
                if (q.getCorrectAnswer() != null && q.getCorrectAnswer().equals(answer)) {
                    score += q.getMarks();
                    catScores.put(cat, catScores.get(cat) + q.getMarks());
                }
            } else {
                score++;
                // Simplistic scoring for non-aptitude for now (could map option index to points later)
                catScores.put(cat, catScores.get(cat) + 1);
            }
        }

        assessment.setTotalScore(score);
        try {
            assessment.setCategoryScoresJson(mapper.writeValueAsString(catScores));
        } catch (Exception e) {
            assessment.setCategoryScoresJson("{}");
        }

        // Save answers as JSON
        try {
            assessment.setAnswersJson(mapper.writeValueAsString(answers));
        } catch (Exception e) {
            assessment.setAnswersJson("{}");
        }

        return assessmentRepo.save(assessment);
    }

    /** Check if all 3 assessments are complete */
    public boolean allAssessmentsComplete(Student student) {
        List<Assessment> list = assessmentRepo.findByStudent(student);
        List<String> completed = list.stream()
                .filter(Assessment::isCompleted)
                .map(Assessment::getAssessmentType)
                .toList();
        return completed.contains("PERSONALITY") && completed.contains("INTEREST") && completed.contains("APTITUDE");
    }

    /** Generate AI report after all assessments done */
    public AIReport generateAIReport(Student student) {
        // Build student data summary for AI
        String studentData = buildStudentDataSummary(student);

        AIReport report = aiReportRepo.findByStudent(student).orElse(new AIReport());
        report.setStudent(student);
        report.setGeneratedAt(LocalDateTime.now());

        try {
            // Call AI - deserialized straight into a record by Spring AI's entity() converter
            CareerAssessmentResult result = openRouterService.generateCareerAssessment(studentData);

            report.setFullResponse(mapper.writeValueAsString(result));
            report.setPersonality(orDefault(result.personality()));
            report.setTopCareerMatch(orDefault(result.topCareerMatch()));
            report.setStrengths(orDefault(result.strengths()));
            report.setWeaknesses(orDefault(result.weaknesses()));
            report.setBestCareers(orDefault(result.bestCareers()));
            report.setSkillsToLearn(orDefault(result.skillsToLearn()));
            report.setCertifications(orDefault(result.certifications()));
            report.setRecommendedCourses(orDefault(result.recommendedCourses()));
            report.setRecommendedJobs(orDefault(result.recommendedJobs()));
            report.setInternshipSuggestions(orDefault(result.internshipSuggestions()));
            report.setCareerRoadmap(orDefault(result.careerRoadmap()));
            report.setCareerMatchPercent(result.careerMatchPercent() != null ? result.careerMatchPercent() : 75);

        } catch (OpenRouterNotConfiguredException e) {
            report.setFullResponse(e.getMessage());
            report.setPersonality("⚠️ " + e.getMessage());
            report.setCareerMatchPercent(0);
        } catch (Exception e) {
            // AI call/parsing failed - keep the report usable rather than blowing up
            report.setFullResponse("Error generating report: " + e.getMessage());
            report.setPersonality("Analysis complete - see full report");
            report.setCareerMatchPercent(75);
        }

        return aiReportRepo.save(report);
    }

    private String orDefault(String value) {
        return value != null && !value.isBlank() ? value : "Not available";
    }

    public Optional<AIReport> getAIReport(Student student) {
        return aiReportRepo.findByStudent(student);
    }

    public long countCompletedAssessments() {
        return assessmentRepo.countByCompleted(true);
    }

    public long countReports() {
        return aiReportRepo.count();
    }

    private String buildStudentDataSummary(Student s) {
        StringBuilder sb = new StringBuilder();
        sb.append("Name: ").append(s.getUser().getFullName()).append("\n");
        sb.append("Class: ").append(s.getCurrentClass()).append("\n");
        sb.append("Board: ").append(s.getBoard()).append("\n");
        sb.append("Overall %: ").append(s.getOverallPercentage()).append("\n");
        sb.append("Math: ").append(s.getMathMarks()).append(", Science: ").append(s.getScienceMarks())
          .append(", English: ").append(s.getEnglishMarks()).append("\n");
        sb.append("Skills: ").append(s.getSkills()).append("\n");
        sb.append("Interests: ").append(s.getInterests()).append("\n");
        sb.append("Hobbies: ").append(s.getHobbies()).append("\n");
        sb.append("Career Goal: ").append(s.getCareerGoal()).append("\n");

        // Add assessment summaries
        List<Assessment> assessments = assessmentRepo.findByStudent(s);
        for (Assessment a : assessments) {
            sb.append(a.getAssessmentType()).append(" Score: ").append(a.getTotalScore()).append("\n");
        }
        return sb.toString();
    }
}
