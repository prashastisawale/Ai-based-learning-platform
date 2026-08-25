package com.ailearningplatform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "learning_paths")
public class LearningPath {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private LocalDateTime createdAt;

    public LearningPath() {}

    public LearningPath(Long id, User student, String title, String description, LocalDateTime createdAt) {
        this.id = id;
        this.student = student;
        this.title = title;
        this.description = description;
        this.createdAt = createdAt;
    }

    public static LearningPathBuilder builder() {
        return new LearningPathBuilder();
    }

    public static class LearningPathBuilder {
        private Long id;
        private User student;
        private String title;
        private String description;
        private LocalDateTime createdAt;

        public LearningPathBuilder id(Long id) { this.id = id; return this; }
        public LearningPathBuilder student(User student) { this.student = student; return this; }
        public LearningPathBuilder title(String title) { this.title = title; return this; }
        public LearningPathBuilder description(String description) { this.description = description; return this; }
        public LearningPathBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public LearningPath build() {
            return new LearningPath(id, student, title, description, createdAt);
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
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
