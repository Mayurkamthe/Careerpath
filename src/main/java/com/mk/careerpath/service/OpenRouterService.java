package com.mk.careerpath.service;

import com.mk.careerpath.entity.SystemSettings;
import com.mk.careerpath.repository.SystemSettingsRepository;
import com.mk.careerpath.service.ai.CareerAssessmentResult;
import com.mk.careerpath.service.ai.GeneratedQuestion;
import com.mk.careerpath.service.ai.OpenRouterNotConfiguredException;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.ai.openai.OpenAiChatOptions;
import org.springframework.ai.openai.api.OpenAiApi;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * OpenRouterService - handles all AI calls via OpenRouter, using Spring AI's
 * OpenAiChatModel (OpenRouter exposes an OpenAI-compatible Chat Completions API).
 * Supports Gemini, GPT, Claude, DeepSeek models - whatever the configured model id supports.
 *
 * The API key and model are stored in SystemSettings and can be changed at runtime from
 * Admin -> System Settings, so a fresh OpenAiChatModel/ChatClient is built per call rather
 * than wired once as a singleton bean.
 *
 * Two flavors of output:
 *  - Plain text (chat/careerChat/careerChatStream) for the student-facing free-form chat.
 *  - Structured (generateCareerAssessment/generateQuestions) which uses Spring AI's
 *    ChatClient#entity(...) to deserialize directly into a record, instead of asking the
 *    model to "respond only with JSON" and hand-parsing/repairing the string ourselves.
 */
@Service
public class OpenRouterService {

    @Value("${app.openrouter.base-url}")
    private String baseUrl;

    @Value("${app.openrouter.model}")
    private String defaultModel;

    @Autowired
    private SystemSettingsRepository settingsRepo;

    // ==================== PLAIN TEXT CHAT ====================

    /**
     * Send a message to OpenRouter AI (via Spring AI) and get a plain-text response.
     * Never throws - configuration/call errors are turned into a user-facing ⚠️/❌ string,
     * since this is used directly in student-facing chat.
     */
    public String chat(String systemPrompt, String userMessage) {
        try {
            ChatClient chatClient = buildChatClient();
            String content = chatClient.prompt()
                    .system(systemPrompt)
                    .user(userMessage)
                    .call()
                    .content();

            return (content != null && !content.isBlank())
                    ? content
                    : "❌ AI Error: empty response from model.";

        } catch (OpenRouterNotConfiguredException e) {
            return "⚠️ " + e.getMessage();
        } catch (Exception e) {
            return "❌ Error calling AI: " + e.getMessage();
        }
    }

    /**
     * Streaming variant of {@link #chat}, emitting response text chunks as they arrive.
     * Used by the live-typing chat UI. Errors are emitted as a single text chunk rather
     * than a reactive error signal, so the UI can render them like a normal message.
     */
    public Flux<String> chatStream(String systemPrompt, String userMessage) {
        try {
            ChatClient chatClient = buildChatClient();
            return chatClient.prompt()
                    .system(systemPrompt)
                    .user(userMessage)
                    .stream()
                    .content();
        } catch (OpenRouterNotConfiguredException e) {
            return Flux.just("⚠️ " + e.getMessage());
        } catch (Exception e) {
            return Flux.just("❌ Error calling AI: " + e.getMessage());
        }
    }

    /**
     * AI chat for career questions
     */
    public String careerChat(String studentContext, String question) {
        return chat(careerChatSystemPrompt(studentContext), question);
    }

    /**
     * Streaming AI chat for career questions - see {@link #chatStream}.
     */
    public Flux<String> careerChatStream(String studentContext, String question) {
        return chatStream(careerChatSystemPrompt(studentContext), question);
    }

    private String careerChatSystemPrompt(String studentContext) {
        return """
            You are a friendly AI career counselor for students in India.
            Help them with career guidance, course selection, and skill development.
            Be concise, practical, and encouraging.
            Student context: """ + studentContext;
    }

    // ==================== STRUCTURED OUTPUT ====================

    /**
     * Generate a career assessment from student data as a typed record - no manual
     * JSON parsing, markdown-fence stripping, or "Not available" fallbacks needed by callers.
     *
     * @throws OpenRouterNotConfiguredException if no API key is set in System Settings
     */
    public CareerAssessmentResult generateCareerAssessment(String studentData) {
        String systemPrompt = """
            You are an expert career counselor AI. Analyze the student's profile and assessment data.
            Provide: a 2-3 sentence personality description, 4-5 key strengths, 2-3 areas to
            improve, the top 5 career options with brief reasons, an overall career-match
            percentage (0-100), 5 skills to develop, 3-4 relevant certifications, 3-4 specific
            online courses, 3-4 entry-level job titles, 3-4 internship types, and a 5-year
            step-by-step career roadmap.
            """;

        ChatClient chatClient = buildChatClient();
        return chatClient.prompt()
                .system(systemPrompt)
                .user("Analyze this student: " + studentData)
                .call()
                .entity(CareerAssessmentResult.class);
    }

    /**
     * Generate assessment questions using AI, as a typed list - no manual JSON array
     * parsing needed by callers.
     *
     * @throws OpenRouterNotConfiguredException if no API key is set in System Settings
     */
    public List<GeneratedQuestion> generateQuestions(String questionType, String topic, int count) {
        String systemPrompt = """
            You are an expert exam question creator for student career assessments in India.
            Generate exactly the requested number of MCQ questions, unique, relevant, and
            appropriate for 11th/12th grade students.
            For PERSONALITY and INTEREST questions, correctAnswer should be null.
            For APTITUDE questions, correctAnswer must be A, B, C, or D.
            """;

        String userMessage = String.format(
            "Generate %d %s type questions%s.",
            count,
            questionType,
            topic != null && !topic.isBlank() ? " on the topic: " + topic : ""
        );

        ChatClient chatClient = buildChatClient();
        return chatClient.prompt()
                .system(systemPrompt)
                .user(userMessage)
                .call()
                .entity(new ParameterizedTypeReference<List<GeneratedQuestion>>() {
                });
    }

    // ==================== INTERNAL HELPERS ====================

    // Build a ChatClient backed by an OpenAiChatModel pointed at OpenRouter,
    // using the currently configured api key/model (read from SystemSettings).
    private ChatClient buildChatClient() {
        String apiKey = getApiKey();
        if (apiKey == null || apiKey.equals("YOUR_API_KEY_HERE") || apiKey.isBlank()) {
            throw new OpenRouterNotConfiguredException(
                    "OpenRouter API key not configured. Please go to Admin → System Settings and add your API key from https://openrouter.ai");
        }
        String model = getModel();

        OpenAiApi openAiApi = OpenAiApi.builder()
                .baseUrl(baseUrl)
                .apiKey(apiKey)
                .build();

        OpenAiChatOptions options = OpenAiChatOptions.builder()
                .model(model)
                .maxTokens(1500)
                .httpHeaders(Map.of(
                        "HTTP-Referer", "http://localhost:8080",
                        "X-Title", "AI Career Portal"))
                .build();

        OpenAiChatModel chatModel = OpenAiChatModel.builder()
                .openAiApi(openAiApi)
                .defaultOptions(options)
                .build();

        return ChatClient.builder(chatModel).build();
    }

    // Get API key from settings
    private String getApiKey() {
        Optional<SystemSettings> setting = settingsRepo.findBySettingKey("openrouter_api_key");
        return setting.map(SystemSettings::getSettingValue).orElse(null);
    }

    // Get model from settings
    private String getModel() {
        Optional<SystemSettings> setting = settingsRepo.findBySettingKey("openrouter_model");
        return setting.map(SystemSettings::getSettingValue).orElse(defaultModel);
    }
}
