package com.ailearningplatform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "enrollments", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"student_id", "course_id"})
})
public class Enrollment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    private LocalDateTime enrollmentDate;

    private Double completionPercentage = 0.0;

    private boolean completed = false;

    private LocalDateTime completedAt;

    public Enrollment() {}

    public Enrollment(Long id, User student, Course course, LocalDateTime enrollmentDate, Double completionPercentage, boolean completed, LocalDateTime completedAt) {
        this.id = id;
        this.student = student;
        this.course = course;
        this.enrollmentDate = enrollmentDate;
        this.completionPercentage = completionPercentage != null ? completionPercentage : 0.0;
        this.completed = completed;
        this.completedAt = completedAt;
    }

    public static EnrollmentBuilder builder() {
        return new EnrollmentBuilder();
    }

    public static class EnrollmentBuilder {
        private Long id;
        private User student;
        private Course course;
        private LocalDateTime enrollmentDate;
        private Double completionPercentage = 0.0;
        private boolean completed = false;
        private LocalDateTime completedAt;

        public EnrollmentBuilder id(Long id) { this.id = id; return this; }
        public EnrollmentBuilder student(User student) { this.student = student; return this; }
        public EnrollmentBuilder course(Course course) { this.course = course; return this; }
        public EnrollmentBuilder enrollmentDate(LocalDateTime enrollmentDate) { this.enrollmentDate = enrollmentDate; return this; }
        public EnrollmentBuilder completionPercentage(Double completionPercentage) { this.completionPercentage = completionPercentage; return this; }
        public EnrollmentBuilder completed(boolean completed) { this.completed = completed; return this; }
        public EnrollmentBuilder completedAt(LocalDateTime completedAt) { this.completedAt = completedAt; return this; }

        public Enrollment build() {
            return new Enrollment(id, student, course, enrollmentDate, completionPercentage, completed, completedAt);
        }
    }

    @PrePersist
    protected void onCreate() {
        if (this.enrollmentDate == null) {
            this.enrollmentDate = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public LocalDateTime getEnrollmentDate() { return enrollmentDate; }
    public void setEnrollmentDate(LocalDateTime enrollmentDate) { this.enrollmentDate = enrollmentDate; }
    public Double getCompletionPercentage() { return completionPercentage; }
    public void setCompletionPercentage(Double completionPercentage) { this.completionPercentage = completionPercentage; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
