package com.ailearningplatform.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "quiz_answers")
public class QuizAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "attempt_id", nullable = false)
    private QuizAttempt attempt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    private String selectedAnswer;

    private boolean correct;

    public QuizAnswer() {}

    public QuizAnswer(Long id, QuizAttempt attempt, Question question, String selectedAnswer, boolean correct) {
        this.id = id;
        this.attempt = attempt;
        this.question = question;
        this.selectedAnswer = selectedAnswer;
        this.correct = correct;
    }

    public static QuizAnswerBuilder builder() {
        return new QuizAnswerBuilder();
    }

    public static class QuizAnswerBuilder {
        private Long id;
        private QuizAttempt attempt;
        private Question question;
        private String selectedAnswer;
        private boolean correct;

        public QuizAnswerBuilder id(Long id) { this.id = id; return this; }
        public QuizAnswerBuilder attempt(QuizAttempt attempt) { this.attempt = attempt; return this; }
        public QuizAnswerBuilder question(Question question) { this.question = question; return this; }
        public QuizAnswerBuilder selectedAnswer(String selectedAnswer) { this.selectedAnswer = selectedAnswer; return this; }
        public QuizAnswerBuilder correct(boolean correct) { this.correct = correct; return this; }

        public QuizAnswer build() {
            return new QuizAnswer(id, attempt, question, selectedAnswer, correct);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public QuizAttempt getAttempt() { return attempt; }
    public void setAttempt(QuizAttempt attempt) { this.attempt = attempt; }
    public Question getQuestion() { return question; }
    public void setQuestion(Question question) { this.question = question; }
    public String getSelectedAnswer() { return selectedAnswer; }
    public void setSelectedAnswer(String selectedAnswer) { this.selectedAnswer = selectedAnswer; }
    public boolean isCorrect() { return correct; }
    public void setCorrect(boolean correct) { this.correct = correct; }
}
