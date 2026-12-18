package com.mk.careerpath.service.ai;

import java.util.List;

public record ATSAnalysisResult(
        Integer atsScore,
        List<String> matchedSkills,
        List<String> missingKeywords,
        List<String> improvementSuggestions
) {}
