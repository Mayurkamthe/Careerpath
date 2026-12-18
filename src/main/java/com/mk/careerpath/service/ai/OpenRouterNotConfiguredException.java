package com.mk.careerpath.service.ai;

/**
 * Thrown when no OpenRouter API key has been set in Admin -> System Settings.
 * Callers can catch this specifically to show a friendly "please configure" message
 * instead of a generic AI-call failure.
 */
public class OpenRouterNotConfiguredException extends RuntimeException {
    public OpenRouterNotConfiguredException(String message) {
        super(message);
    }
}
