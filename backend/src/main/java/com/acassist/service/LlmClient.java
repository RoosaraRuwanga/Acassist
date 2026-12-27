package com.acassist.service;

/** One method so the AI provider can be swapped or mocked. */
public interface LlmClient {
    String complete(String systemPrompt, String userPrompt);
}
