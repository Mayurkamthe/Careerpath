package com.mk.careerpath.service;

import com.mk.careerpath.entity.ChatHistory;
import com.mk.careerpath.entity.Student;
import com.mk.careerpath.repository.ChatHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;

import java.util.List;

/**
 * ChatService - manages AI career chat
 */
@Service
public class ChatService {

    @Autowired
    private ChatHistoryRepository chatRepo;

    @Autowired
    private OpenRouterService openRouterService;

    // =========================================================
    // CHAT HISTORY
    // =========================================================

    public List<ChatHistory> getChatHistory(Student student) {
        return chatRepo.findByStudentOrderByChatTimeAsc(student);
    }

    // =========================================================
    // NORMAL CHAT
    // =========================================================

    /**
     * Send message to AI and save the response to chat history.
     */
    public ChatHistory sendMessage(
            Student student,
            String message
    ) {

        String context = buildContext(student);

        String aiResponse =
                openRouterService.careerChat(
                        context,
                        message
                );

        ChatHistory chat = new ChatHistory();

        chat.setStudent(student);
        chat.setUserMessage(message);
        chat.setAiResponse(aiResponse);

        return chatRepo.save(chat);
    }

    // =========================================================
    // STREAMING CHAT
    // =========================================================

    /**
     * Streaming chat.
     *
     * The AI response is streamed to the browser and the
     * complete response is saved after streaming finishes.
     */
    public Flux<String> streamMessage(
            Student student,
            String message
    ) {

        String context = buildContext(student);

        StringBuilder fullResponse = new StringBuilder();

        return openRouterService
                .careerChatStream(context, message)

                .doOnNext(fullResponse::append)

                .doOnComplete(() -> {

                    ChatHistory chat = new ChatHistory();

                    chat.setStudent(student);
                    chat.setUserMessage(message);
                    chat.setAiResponse(fullResponse.toString());

                    chatRepo.save(chat);
                });
    }

    // =========================================================
    // STUDENT CONTEXT
    // =========================================================

    private String buildContext(Student student) {

        return """
                Student Profile:

                Name: %s
                Class: %s
                Interests: %s
                Career Goal: %s
                """.formatted(
                student.getUser().getFullName(),
                student.getCurrentClass(),
                student.getInterests(),
                student.getCareerGoal()
        );
    }
}