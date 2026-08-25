package com.ailearningplatform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_chat_histories")
public class AIChatHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id")
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lesson_id")
    private Lesson lesson;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String userMessage;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String aiResponse;

    private LocalDateTime createdAt;

    public AIChatHistory() {}

    public AIChatHistory(Long id, User student, Course course, Lesson lesson, String userMessage, String aiResponse, LocalDateTime createdAt) {
        this.id = id;
        this.student = student;
        this.course = course;
        this.lesson = lesson;
        this.userMessage = userMessage;
        this.aiResponse = aiResponse;
        this.createdAt = createdAt;
    }

    public static AIChatHistoryBuilder builder() {
        return new AIChatHistoryBuilder();
    }

    public static class AIChatHistoryBuilder {
        private Long id;
        private User student;
        private Course course;
        private Lesson lesson;
        private String userMessage;
        private String aiResponse;
        private LocalDateTime createdAt;

        public AIChatHistoryBuilder id(Long id) { this.id = id; return this; }
        public AIChatHistoryBuilder student(User student) { this.student = student; return this; }
        public AIChatHistoryBuilder course(Course course) { this.course = course; return this; }
        public AIChatHistoryBuilder lesson(Lesson lesson) { this.lesson = lesson; return this; }
        public AIChatHistoryBuilder userMessage(String userMessage) { this.userMessage = userMessage; return this; }
        public AIChatHistoryBuilder aiResponse(String aiResponse) { this.aiResponse = aiResponse; return this; }
        public AIChatHistoryBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public AIChatHistory build() {
            return new AIChatHistory(id, student, course, lesson, userMessage, aiResponse, createdAt);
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
    public Lesson getLesson() { return lesson; }
    public void setLesson(Lesson lesson) { this.lesson = lesson; }
    public String getUserMessage() { return userMessage; }
    public void setUserMessage(String userMessage) { this.userMessage = userMessage; }
    public String getAiResponse() { return aiResponse; }
    public void setAiResponse(String aiResponse) { this.aiResponse = aiResponse; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
