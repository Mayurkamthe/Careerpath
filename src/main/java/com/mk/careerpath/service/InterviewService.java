package com.mk.careerpath.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mk.careerpath.entity.InterviewSession;
import com.mk.careerpath.entity.Student;
import com.mk.careerpath.repository.InterviewSessionRepository;
import com.mk.careerpath.service.ai.InterviewEvaluationResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class InterviewService {

    @Autowired
    private InterviewSessionRepository interviewRepo;

    @Autowired
    private OpenRouterService openRouterService;

    private final ObjectMapper mapper = new ObjectMapper();

    public InterviewSession startSession(Student student, String targetRole, String expLevel, String type, int numQuestions) {
        InterviewSession session = new InterviewSession();
        session.setStudent(student);
        session.setTargetRole(targetRole);
        session.setExperienceLevel(expLevel);
        session.setInterviewType(type);
        session.setStartedAt(LocalDateTime.now());
        
        try {
            List<String> qs = openRouterService.generateInterviewQuestions(targetRole, expLevel, type, numQuestions);
            session.setQuestionsJson(mapper.writeValueAsString(qs));
            session.setAnswersJson("[]"); // Empty answers initially
        } catch (Exception e) {
            session.setQuestionsJson("[\"Error generating questions: " + e.getMessage() + "\"]");
            session.setAnswersJson("[]");
        }
        
        return interviewRepo.save(session);
    }

    public InterviewSession submitAnswer(Long sessionId, int questionIndex, String answerText) throws Exception {
        InterviewSession session = interviewRepo.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
                
        List<String> qs = mapper.readValue(session.getQuestionsJson(), new TypeReference<List<String>>() {});
        if (questionIndex < 0 || questionIndex >= qs.size()) {
            throw new IllegalArgumentException("Invalid question index");
        }
        
        String question = qs.get(questionIndex);
        
        InterviewEvaluationResult eval = openRouterService.evaluateInterviewAnswer(question, answerText, session.getTargetRole());
        
        List<Map<String, Object>> answers = mapper.readValue(session.getAnswersJson(), new TypeReference<List<Map<String, Object>>>() {});
        
        Map<String, Object> ansRecord = new HashMap<>();
        ansRecord.put("questionIndex", questionIndex);
        ansRecord.put("answerText", answerText);
        ansRecord.put("contentScore", eval.contentScore());
        ansRecord.put("feedback", eval.feedback());
        ansRecord.put("expectedConcepts", eval.expectedConcepts());
        
        // Remove existing answer for this question if it exists (allow retries)
        answers.removeIf(a -> (Integer) a.get("questionIndex") == questionIndex);
        answers.add(ansRecord);
        
        session.setAnswersJson(mapper.writeValueAsString(answers));
        
        return interviewRepo.save(session);
    }

    public InterviewSession completeSession(Long sessionId) throws Exception {
        InterviewSession session = interviewRepo.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
                
        List<Map<String, Object>> answers = mapper.readValue(session.getAnswersJson(), new TypeReference<List<Map<String, Object>>>() {});
        
        int totalContentScore = 0;
        for (Map<String, Object> ans : answers) {
            if (ans.get("contentScore") != null) {
                totalContentScore += (Integer) ans.get("contentScore");
            }
        }
        
        int avgContentScore = answers.isEmpty() ? 0 : totalContentScore / answers.size();
        
        session.setContentScore(avgContentScore);
        
        // Calculate overall score considering speech and non-verbal if they exist
        int overall = avgContentScore;
        int parts = 1;
        if (session.getSpeechScore() != null) {
            overall += session.getSpeechScore();
            parts++;
        }
        if (session.getNonVerbalScore() != null) {
            overall += session.getNonVerbalScore();
            parts++;
        }
        
        session.setOverallScore(overall / parts); 
        session.setCompleted(true);
        session.setCompletedAt(LocalDateTime.now());
        
        return interviewRepo.save(session);
    }

    public List<InterviewSession> getStudentSessions(Student student) {
        return interviewRepo.findByStudentOrderByStartedAtDesc(student);
    }

    public InterviewSession analyzeSpeech(Long sessionId, byte[] audioData) throws Exception {
        InterviewSession session = interviewRepo.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        // TODO: Implement actual Speech-to-Text and tonal analysis using a model like Whisper or Gemini Audio
        // For now, we simulate a speech score.
        session.setSpeechScore(85); // Simulated score
        return interviewRepo.save(session);
    }

    public InterviewSession analyzeNonVerbal(Long sessionId, byte[] videoData) throws Exception {
        InterviewSession session = interviewRepo.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found"));
        // TODO: Implement actual CNN/Vision based facial expression analysis (e.g. OpenCV + deep learning)
        // For now, we simulate a non-verbal engagement score.
        session.setNonVerbalScore(78); // Simulated score
        return interviewRepo.save(session);
    }
}
