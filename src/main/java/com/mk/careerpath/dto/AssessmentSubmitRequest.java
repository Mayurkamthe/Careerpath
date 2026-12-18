package com.mk.careerpath.dto;

import java.util.Map;

public record AssessmentSubmitRequest(
        String assessmentType,
        Map<String, String> answers
) {}
