package com.acassist.service;

/** Used when no API key is set. Returns a generic guide so the feature can be demonstrated offline. */
public class MockLlmClient implements LlmClient {

    @Override
    public String complete(String systemPrompt, String userPrompt) {
        return """
                {
                  "summary": "Sample guide (no AI key is configured, so this text is generic). Break the task into small steps and start with the requirements.",
                  "steps": [
                    {"title": "Read the brief", "description": "Highlight the deliverables, marking criteria and deadline.", "estMinutes": 20},
                    {"title": "Plan the structure", "description": "List the sections or parts you need and what each must contain.", "estMinutes": 30},
                    {"title": "Do a first draft", "description": "Complete the easiest parts first to build momentum.", "estMinutes": 90},
                    {"title": "Review against the criteria", "description": "Check each requirement and fix gaps.", "estMinutes": 30}
                  ],
                  "keyConcepts": ["Requirements", "Marking criteria"],
                  "selfCheckQuestions": ["Does my work answer every part of the brief?", "Can I explain each decision I made?"],
                  "commonMistakes": ["Starting without reading the criteria", "Leaving review until the last hour"],
                  "askLecturerWhen": "Ask if a requirement is unclear or two requirements seem to conflict."
                }
                """;
    }
}
