package com.mk.careerpath.service;

import com.mk.careerpath.service.ai.CareerAssessmentResult;
import com.mk.careerpath.service.ai.GeneratedQuestion;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;

@Service
public class OpenRouterService {

    private final ChatClient chatClient;

    public OpenRouterService(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    // ==================== PLAIN TEXT CHAT ====================

    public String chat(String systemPrompt, String userMessage) {

        try {
            String content = chatClient.prompt()
                    .system(systemPrompt)
                    .user(userMessage)
                    .call()
                    .content();

            return content != null && !content.isBlank()
                    ? content
                    : "❌ AI Error: empty response from model.";

        } catch (Exception e) {
            return "❌ Error calling AI: " + e.getMessage();
        }
    }

    // ==================== STREAMING CHAT ====================

    public Flux<String> chatStream(
            String systemPrompt,
            String userMessage
    ) {

        try {
            return chatClient.prompt()
                    .system(systemPrompt)
                    .user(userMessage)
                    .stream()
                    .content();

        } catch (Exception e) {
            return Flux.just("❌ Error calling AI: " + e.getMessage());
        }
    }

    // ==================== CAREER CHAT ====================

    public String careerChat(
            String studentContext,
            String question
    ) {

        return chat(
                careerChatSystemPrompt(studentContext),
                question
        );
    }

    public Flux<String> careerChatStream(
            String studentContext,
            String question
    ) {

        return chatStream(
                careerChatSystemPrompt(studentContext),
                question
        );
    }

    private String careerChatSystemPrompt(String studentContext) {

        return """
            You are a friendly and expert AI career counselor for students in India.

            Your core responsibilities:
            - Guide students toward suitable careers and educational paths.
            - Recommend specific skills, certifications, and resources.
            - Base advice on the student's profile.
            - Never guarantee salaries or jobs.

            CRITICAL CONSTRAINTS FOR EVERY RESPONSE:
            - BE MINIMAL: Your responses must be extremely brief. Limit yourself to a maximum of 3-4 short sentences or a very short bulleted list.
            - BE MEANINGFUL: Avoid all fluff, generic pleasantries, and stating the obvious. Every word must add direct value.
            - BE ACTIONABLE: Focus on concrete next steps, specific resources, or direct answers.
            - ASK TO CLARIFY: If a student's question is too broad, do not guess. Ask one short, highly targeted question to narrow down their interests.

            Student Profile:
            %s
            """.formatted(studentContext);
    }
    // ==================== CAREER ASSESSMENT ====================

    public CareerAssessmentResult generateCareerAssessment(
            String studentData
    ) {

        String systemPrompt = """
                You are an expert AI career counselor.

                Analyze the student's profile and assessment results.

                Generate:
                1. A 2-3 sentence personality description.
                2. 4-5 key strengths.
                3. 2-3 areas for improvement.
                4. Top 5 suitable career options with reasons.
                5. Overall career-match percentage from 0 to 100.
                6. 5 important skills to develop.
                7. 3-4 relevant certifications.
                8. 3-4 specific online courses.
                9. 3-4 suitable entry-level job titles.
                10. 3-4 suitable internship types.
                11. A practical 5-year career roadmap.

                Base recommendations on the student's actual data.
                Do not invent achievements or qualifications.
                """;

        return chatClient.prompt()
                .system(systemPrompt)
                .user("""
                        Analyze this student profile:

                        %s
                        """.formatted(studentData))
                .call()
                .entity(CareerAssessmentResult.class);
    }

    // ==================== AI QUESTIONS ====================

    public List<GeneratedQuestion> generateQuestions(
            String questionType,
            String topic,
            int count
    ) {

        String systemPrompt = """
                You are an expert question creator for student career assessments in India.

                Generate exactly the requested number of multiple-choice questions.

                Requirements:
                - Questions must be unique.
                - Questions must be relevant to the requested type.
                - Questions should be appropriate for 11th and 12th grade students.
                - Each question must contain four options: A, B, C and D.

                For PERSONALITY questions:
                - correctAnswer must be null.

                For INTEREST questions:
                - correctAnswer must be null.

                For APTITUDE questions:
                - correctAnswer must be exactly A, B, C or D.

                Return structured data matching the GeneratedQuestion model.
                """;

        String userMessage = """
                Generate %d %s questions%s.

                Do not generate fewer or more than %d questions.
                """.formatted(
                count,
                questionType,
                topic != null && !topic.isBlank()
                        ? "\nTopic: " + topic
                        : "",
                count
        );

        return chatClient.prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .entity(new ParameterizedTypeReference<List<GeneratedQuestion>>() {
                });
    }

    // ==================== SKILL GAP ANALYSIS ====================

    public com.mk.careerpath.service.ai.SkillGapResult analyzeSkillGap(
            String studentProfile,
            String careerName,
            String requiredSkills
    ) {
        String systemPrompt = """
                You are an expert technical recruiter and career advisor.
                Analyze the student's profile and compare it with the target career requirements.

                Identify:
                1. Strong skills (skills the student has that match the career).
                2. Weak skills (skills the student has basic knowledge of but needs improvement).
                3. Missing skills (critical skills for the career that the student completely lacks).
                4. Recommend 3-5 specific courses to bridge the gaps.
                5. Recommend 2-3 certifications.
                6. Recommend 2-3 project ideas to build the missing/weak skills.
                7. Provide a readiness percentage (0-100).
                """;

        String userMessage = """
                Target Career: %s
                Required Skills: %s

                Student Profile:
                %s
                """.formatted(careerName, requiredSkills, studentProfile);

        return chatClient.prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .entity(com.mk.careerpath.service.ai.SkillGapResult.class);
    }

    // ==================== RESUME & ATS ====================

    public com.mk.careerpath.service.ai.ATSAnalysisResult analyzeResume(String resumeContent, String jobDescription) {
        String systemPrompt = """
                You are an expert ATS (Applicant Tracking System) analyzer and technical recruiter.
                Analyze the provided resume against the given job description.

                Generate:
                1. An ATS compatibility score (0-100).
                2. A list of exactly matched skills/keywords.
                3. A list of missing keywords/skills required by the job.
                4. 3-4 specific improvement suggestions for the resume.
                """;

        String userMessage = """
                JOB DESCRIPTION:
                %s

                RESUME:
                %s
                """.formatted(jobDescription, resumeContent);

        return chatClient.prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .entity(com.mk.careerpath.service.ai.ATSAnalysisResult.class);
    }

    public String generateCoverLetter(String studentProfile, String jobDescription) {
        String systemPrompt = """
                You are an expert career coach and professional copywriter.
                Write a tailored, professional, and concise cover letter for the student applying to the provided job description.
                Use their profile data. Do not make up experience, but highlight their relevant academic achievements, skills, and projects enthusiastically.
                Output ONLY the text of the cover letter.
                """;

        String userMessage = """
                JOB DESCRIPTION:
                %s

                STUDENT PROFILE:
                %s
                """.formatted(jobDescription, studentProfile);

        return chatClient.prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .content();
    }

    // ==================== MOCK INTERVIEW ====================

    public List<String> generateInterviewQuestions(String targetRole, String experienceLevel, String interviewType, int count) {
        String systemPrompt = """
                You are an expert technical interviewer.
                Generate exactly the requested number of interview questions.
                Format the output as a simple JSON array of strings: ["question 1", "question 2"]
                Ensure the questions are realistic and challenging enough for the given role and experience level.
                """;

        String userMessage = """
                Role: %s
                Experience Level: %s
                Interview Type (e.g., Technical, Behavioral, Leadership): %s
                Number of Questions: %d
                """.formatted(targetRole, experienceLevel, interviewType, count);

        return chatClient.prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .entity(new ParameterizedTypeReference<List<String>>() {});
    }

    public com.mk.careerpath.service.ai.InterviewEvaluationResult evaluateInterviewAnswer(String question, String answer, String targetRole) {
        String systemPrompt = """
                You are an expert interviewer evaluating a candidate's answer.
                Analyze the response based on relevance, technical concepts, completeness, and clarity.

                Generate:
                1. A content score from 0 to 100.
                2. Constructive feedback on what was good and what could be improved.
                3. A brief outline of the key concepts that should have been covered in an ideal answer.
                """;

        String userMessage = """
                Target Role: %s

                Question:
                %s

                Candidate's Answer:
                %s
                """.formatted(targetRole, question, answer);

        return chatClient.prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .entity(com.mk.careerpath.service.ai.InterviewEvaluationResult.class);
    }
}