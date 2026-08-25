package com.ailearningplatform.dto;

import java.util.Map;

public class SubmitQuizAttemptRequest {
    
    private Map<Long, String> answers; // questionId -> selectedAnswer (A/B/C/D)

    public SubmitQuizAttemptRequest() {}

    public SubmitQuizAttemptRequest(Map<Long, String> answers) {
        this.answers = answers;
    }

    public Map<Long, String> getAnswers() { return answers; }
    public void setAnswers(Map<Long, String> answers) { this.answers = answers; }
}
