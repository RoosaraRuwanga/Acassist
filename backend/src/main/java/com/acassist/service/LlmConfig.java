package com.acassist.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class LlmConfig {

    /**
     * Uses Gemini when a key is available (property llm.api-key, or the environment
     * variable LLM_API_KEY or GEMINI_API_KEY). Otherwise uses the mock guide.
     */
    @Bean
    public LlmClient llmClient(@Value("${llm.api-key:${GEMINI_API_KEY:}}") String apiKey,
                               @Value("${llm.model:gemini-3.5-flash}") String model) {
        return (apiKey == null || apiKey.isBlank()) ? new MockLlmClient() : new GeminiLlmClient(apiKey, model);
    }
}
