package com.mk.careerpath.service.ai;

/**
 * A single AI-generated assessment question, produced via Spring AI's
 * ChatClient#entity(...) structured output instead of hand-parsed JSON.
 * correctAnswer is null for PERSONALITY/INTEREST questions.
 */
public record GeneratedQuestion(
        String questionText,
        String optionA,
        String optionB,
        String optionC,
        String optionD,
        String correctAnswer
) {
}
