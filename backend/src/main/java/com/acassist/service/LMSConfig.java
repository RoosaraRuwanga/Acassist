package com.acassist.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class LMSConfig {

    @Bean
    public LMSClient lmsClient(
            @Value("${lms.mock:true}") boolean mock,
            @Value("${lms.base-url:https://lms.nibmworldwide.com}") String baseUrl) {
        return new MockLMSClient();
        //return mock ? new MockLMSClient() : new MoodleLMSClient(baseUrl);
    }
}