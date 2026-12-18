package com.mk.careerpath.service.ai;

import java.util.List;

public record SkillGapResult(
        List<String> strongSkills,
        List<String> weakSkills,
        List<String> missingSkills,
        List<String> recommendedCourses,
        List<String> recommendedCertifications,
        List<String> recommendedProjects,
        Integer readinessPercentage
) {}
