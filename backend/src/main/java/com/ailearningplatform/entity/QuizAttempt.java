package com.ailearningplatform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_attempts")
public class QuizAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    private Integer score;

    private Integer totalMarks;

    private Double percentage;

    private LocalDateTime attemptDate;

    public QuizAttempt() {}

    public QuizAttempt(Long id, Quiz quiz, User student, Integer score, Integer totalMarks, Double percentage, LocalDateTime attemptDate) {
        this.id = id;
        this.quiz = quiz;
        this.student = student;
        this.score = score;
        this.totalMarks = totalMarks;
        this.percentage = percentage;
        this.attemptDate = attemptDate;
    }

    public static QuizAttemptBuilder builder() {
        return new QuizAttemptBuilder();
    }

    public static class QuizAttemptBuilder {
        private Long id;
        private Quiz quiz;
        private User student;
        private Integer score;
        private Integer totalMarks;
        private Double percentage;
        private LocalDateTime attemptDate;

        public QuizAttemptBuilder id(Long id) { this.id = id; return this; }
        public QuizAttemptBuilder quiz(Quiz quiz) { this.quiz = quiz; return this; }
        public QuizAttemptBuilder student(User student) { this.student = student; return this; }
        public QuizAttemptBuilder score(Integer score) { this.score = score; return this; }
        public QuizAttemptBuilder totalMarks(Integer totalMarks) { this.totalMarks = totalMarks; return this; }
        public QuizAttemptBuilder percentage(Double percentage) { this.percentage = percentage; return this; }
        public QuizAttemptBuilder attemptDate(LocalDateTime attemptDate) { this.attemptDate = attemptDate; return this; }

        public QuizAttempt build() {
            return new QuizAttempt(id, quiz, student, score, totalMarks, percentage, attemptDate);
        }
    }

    @PrePersist
    protected void onCreate() {
        if (this.attemptDate == null) {
            this.attemptDate = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Quiz getQuiz() { return quiz; }
    public void setQuiz(Quiz quiz) { this.quiz = quiz; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public Integer getTotalMarks() { return totalMarks; }
    public void setTotalMarks(Integer totalMarks) { this.totalMarks = totalMarks; }
    public Double getPercentage() { return percentage; }
    public void setPercentage(Double percentage) { this.percentage = percentage; }
    public LocalDateTime getAttemptDate() { return attemptDate; }
    public void setAttemptDate(LocalDateTime attemptDate) { this.attemptDate = attemptDate; }
}
