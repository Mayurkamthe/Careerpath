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

                Your responsibilities:
                - Help students choose suitable careers.
                - Explain courses, degrees and career paths.
                - Recommend practical skills.
                - Suggest certifications and learning resources.
                - Give realistic and encouraging advice.
                - Consider the student's interests, aptitude and personality.
                - Do not make unrealistic guarantees about salaries or jobs.

                Keep answers:
                - Clear
                - Practical
                - Concise
                - Student-friendly
                - Encouraging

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
}