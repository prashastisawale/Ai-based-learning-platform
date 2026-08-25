package com.ailearningplatform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_recommendations")
public class AIRecommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(columnDefinition = "TEXT")
    private String reason;

    private Double recommendationScore;

    private LocalDateTime createdAt;

    public AIRecommendation() {}

    public AIRecommendation(Long id, User student, Course course, String reason, Double recommendationScore, LocalDateTime createdAt) {
        this.id = id;
        this.student = student;
        this.course = course;
        this.reason = reason;
        this.recommendationScore = recommendationScore;
        this.createdAt = createdAt;
    }

    public static AIRecommendationBuilder builder() {
        return new AIRecommendationBuilder();
    }

    public static class AIRecommendationBuilder {
        private Long id;
        private User student;
        private Course course;
        private String reason;
        private Double recommendationScore;
        private LocalDateTime createdAt;

        public AIRecommendationBuilder id(Long id) { this.id = id; return this; }
        public AIRecommendationBuilder student(User student) { this.student = student; return this; }
        public AIRecommendationBuilder course(Course course) { this.course = course; return this; }
        public AIRecommendationBuilder reason(String reason) { this.reason = reason; return this; }
        public AIRecommendationBuilder recommendationScore(Double recommendationScore) { this.recommendationScore = recommendationScore; return this; }
        public AIRecommendationBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public AIRecommendation build() {
            return new AIRecommendation(id, student, course, reason, recommendationScore, createdAt);
        }
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Double getRecommendationScore() { return recommendationScore; }
    public void setRecommendationScore(Double recommendationScore) { this.recommendationScore = recommendationScore; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
