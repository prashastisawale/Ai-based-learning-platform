package com.ailearningplatform.dto;

public class QuestionDTO {
    
    private Long id;
    private Long quizId;
    private String questionText;
    private String optionA;
    private String optionB;
    private String optionC;
    private String optionD;
    private String correctAnswer;
    private String explanation;
    private String difficulty;

    public QuestionDTO() {}

    public QuestionDTO(Long id, Long quizId, String questionText, String optionA, String optionB, 
                       String optionC, String optionD, String correctAnswer, String explanation, String difficulty) {
        this.id = id;
        this.quizId = quizId;
        this.questionText = questionText;
        this.optionA = optionA;
        this.optionB = optionB;
        this.optionC = optionC;
        this.optionD = optionD;
        this.correctAnswer = correctAnswer;
        this.explanation = explanation;
        this.difficulty = difficulty;
    }

    public static QuestionDTOBuilder builder() {
        return new QuestionDTOBuilder();
    }

    public static class QuestionDTOBuilder {
        private Long id;
        private Long quizId;
        private String questionText;
        private String optionA;
        private String optionB;
        private String optionC;
        private String optionD;
        private String correctAnswer;
        private String explanation;
        private String difficulty;

        public QuestionDTOBuilder id(Long id) { this.id = id; return this; }
        public QuestionDTOBuilder quizId(Long quizId) { this.quizId = quizId; return this; }
        public QuestionDTOBuilder questionText(String questionText) { this.questionText = questionText; return this; }
        public QuestionDTOBuilder optionA(String optionA) { this.optionA = optionA; return this; }
        public QuestionDTOBuilder optionB(String optionB) { this.optionB = optionB; return this; }
        public QuestionDTOBuilder optionC(String optionC) { this.optionC = optionC; return this; }
        public QuestionDTOBuilder optionD(String optionD) { this.optionD = optionD; return this; }
        public QuestionDTOBuilder correctAnswer(String correctAnswer) { this.correctAnswer = correctAnswer; return this; }
        public QuestionDTOBuilder explanation(String explanation) { this.explanation = explanation; return this; }
        public QuestionDTOBuilder difficulty(String difficulty) { this.difficulty = difficulty; return this; }

        public QuestionDTO build() {
            return new QuestionDTO(id, quizId, questionText, optionA, optionB, optionC, optionD, correctAnswer, explanation, difficulty);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getQuizId() { return quizId; }
    public void setQuizId(Long quizId) { this.quizId = quizId; }
    public String getQuestionText() { return questionText; }
    public void setQuestionText(String questionText) { this.questionText = questionText; }
    public String getOptionA() { return optionA; }
    public void setOptionA(String optionA) { this.optionA = optionA; }
    public String getOptionB() { return optionB; }
    public void setOptionB(String optionB) { this.optionB = optionB; }
    public String getOptionC() { return optionC; }
    public void setOptionC(String optionC) { this.optionC = optionC; }
    public String getOptionD() { return optionD; }
    public void setOptionD(String optionD) { this.optionD = optionD; }
    public String getCorrectAnswer() { return correctAnswer; }
    public void setCorrectAnswer(String correctAnswer) { this.correctAnswer = correctAnswer; }
    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
}
