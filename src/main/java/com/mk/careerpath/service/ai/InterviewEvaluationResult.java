package com.mk.careerpath.service.ai;

public record InterviewEvaluationResult(
        Integer contentScore,
        String feedback,
        String expectedConcepts
) {}
