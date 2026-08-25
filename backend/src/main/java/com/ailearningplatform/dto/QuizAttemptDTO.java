package com.ailearningplatform.dto;

import java.time.LocalDateTime;

public class QuizAttemptDTO {
    
    private Long id;
    private Long studentId;
    private String studentName;
    private Long quizId;
    private String quizName;
    private Integer score;
    private Integer totalMarks;
    private Double percentage;
    private LocalDateTime attemptDate;

    public QuizAttemptDTO() {}

    public QuizAttemptDTO(Long id, Long studentId, String studentName, Long quizId, String quizName, 
                          Integer score, Integer totalMarks, Double percentage, LocalDateTime attemptDate) {
        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.quizId = quizId;
        this.quizName = quizName;
        this.score = score;
        this.totalMarks = totalMarks;
        this.percentage = percentage;
        this.attemptDate = attemptDate;
    }

    public static QuizAttemptDTOBuilder builder() {
        return new QuizAttemptDTOBuilder();
    }

    public static class QuizAttemptDTOBuilder {
        private Long id;
        private Long studentId;
        private String studentName;
        private Long quizId;
        private String quizName;
        private Integer score;
        private Integer totalMarks;
        private Double percentage;
        private LocalDateTime attemptDate;

        public QuizAttemptDTOBuilder id(Long id) { this.id = id; return this; }
        public QuizAttemptDTOBuilder studentId(Long studentId) { this.studentId = studentId; return this; }
        public QuizAttemptDTOBuilder studentName(String studentName) { this.studentName = studentName; return this; }
        public QuizAttemptDTOBuilder quizId(Long quizId) { this.quizId = quizId; return this; }
        public QuizAttemptDTOBuilder quizName(String quizName) { this.quizName = quizName; return this; }
        public QuizAttemptDTOBuilder score(Integer score) { this.score = score; return this; }
        public QuizAttemptDTOBuilder totalMarks(Integer totalMarks) { this.totalMarks = totalMarks; return this; }
        public QuizAttemptDTOBuilder percentage(Double percentage) { this.percentage = percentage; return this; }
        public QuizAttemptDTOBuilder attemptDate(LocalDateTime attemptDate) { this.attemptDate = attemptDate; return this; }

        public QuizAttemptDTO build() {
            return new QuizAttemptDTO(id, studentId, studentName, quizId, quizName, score, totalMarks, percentage, attemptDate);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public Long getQuizId() { return quizId; }
    public void setQuizId(Long quizId) { this.quizId = quizId; }
    public String getQuizName() { return quizName; }
    public void setQuizName(String quizName) { this.quizName = quizName; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public Integer getTotalMarks() { return totalMarks; }
    public void setTotalMarks(Integer totalMarks) { this.totalMarks = totalMarks; }
    public Double getPercentage() { return percentage; }
    public void setPercentage(Double percentage) { this.percentage = percentage; }
    public LocalDateTime getAttemptDate() { return attemptDate; }
    public void setAttemptDate(LocalDateTime attemptDate) { this.attemptDate = attemptDate; }
}
