package com.mk.careerpath.service.ai;

/**
 * Structured AI career-assessment output, produced via Spring AI's
 * ChatClient#entity(Class) (BeanOutputConverter) instead of hand-parsed JSON.
 */
public record CareerAssessmentResult(
        String personality,
        String topCareerMatch,
        String strengths,
        String weaknesses,
        String bestCareers,
        Integer careerMatchPercent,
        String skillsToLearn,
        String certifications,
        String recommendedCourses,
        String recommendedJobs,
        String internshipSuggestions,
        String careerRoadmap
) {
}
