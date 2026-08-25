package com.ailearningplatform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "lesson_progress", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"student_id", "lesson_id"})
})
public class LessonProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id", nullable = false)
    private Lesson lesson;

    private boolean completed = false;

    private Double watchedPercentage = 0.0;

    private LocalDateTime lastAccessedAt;

    public LessonProgress() {}

    public LessonProgress(Long id, User student, Lesson lesson, boolean completed, Double watchedPercentage, LocalDateTime lastAccessedAt) {
        this.id = id;
        this.student = student;
        this.lesson = lesson;
        this.completed = completed;
        this.watchedPercentage = watchedPercentage != null ? watchedPercentage : 0.0;
        this.lastAccessedAt = lastAccessedAt;
    }

    public static LessonProgressBuilder builder() {
        return new LessonProgressBuilder();
    }

    public static class LessonProgressBuilder {
        private Long id;
        private User student;
        private Lesson lesson;
        private boolean completed = false;
        private Double watchedPercentage = 0.0;
        private LocalDateTime lastAccessedAt;

        public LessonProgressBuilder id(Long id) { this.id = id; return this; }
        public LessonProgressBuilder student(User student) { this.student = student; return this; }
        public LessonProgressBuilder lesson(Lesson lesson) { this.lesson = lesson; return this; }
        public LessonProgressBuilder completed(boolean completed) { this.completed = completed; return this; }
        public LessonProgressBuilder watchedPercentage(Double watchedPercentage) { this.watchedPercentage = watchedPercentage; return this; }
        public LessonProgressBuilder lastAccessedAt(LocalDateTime lastAccessedAt) { this.lastAccessedAt = lastAccessedAt; return this; }

        public LessonProgress build() {
            return new LessonProgress(id, student, lesson, completed, watchedPercentage, lastAccessedAt);
        }
    }

    @PrePersist
    @PreUpdate
    protected void onAccess() {
        this.lastAccessedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public Lesson getLesson() { return lesson; }
    public void setLesson(Lesson lesson) { this.lesson = lesson; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public Double getWatchedPercentage() { return watchedPercentage; }
    public void setWatchedPercentage(Double watchedPercentage) { this.watchedPercentage = watchedPercentage; }
    public LocalDateTime getLastAccessedAt() { return lastAccessedAt; }
    public void setLastAccessedAt(LocalDateTime lastAccessedAt) { this.lastAccessedAt = lastAccessedAt; }
}
