package com.mk.careerpath.service;

import com.mk.careerpath.entity.*;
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

    @Autowired private ChatHistoryRepository chatRepo;
    @Autowired private OpenRouterService openRouterService;

    public List<ChatHistory> getChatHistory(Student student) {
        return chatRepo.findByStudentOrderByChatTimeAsc(student);
    }

    /** Send message to AI and save to history */
    public ChatHistory sendMessage(Student student, String message) {
        String context = buildContext(student);

        // Get AI response
        String aiResponse = openRouterService.careerChat(context, message);

        // Save to history
        ChatHistory chat = new ChatHistory();
        chat.setStudent(student);
        chat.setUserMessage(message);
        chat.setAiResponse(aiResponse);
        return chatRepo.save(chat);
    }

    /**
     * Streaming variant of {@link #sendMessage}: emits response text chunks as they
     * arrive from the model, then saves the assembled full response to history once
     * the stream completes.
     */
    public Flux<String> streamMessage(Student student, String message) {
        String context = buildContext(student);

        StringBuilder fullResponse = new StringBuilder();
        return openRouterService.careerChatStream(context, message)
                .doOnNext(fullResponse::append)
                .doOnComplete(() -> {
                    ChatHistory chat = new ChatHistory();
                    chat.setStudent(student);
                    chat.setUserMessage(message);
                    chat.setAiResponse(fullResponse.toString());
                    chatRepo.save(chat);
                });
    }

    private String buildContext(Student student) {
        return "Student: " + student.getUser().getFullName()
                + ", Class: " + student.getCurrentClass()
                + ", Interests: " + student.getInterests()
                + ", Career Goal: " + student.getCareerGoal();
    }
}
