package com.ailearningplatform.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "learning_path_items")
public class LearningPathItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "learning_path_id", nullable = false)
    private LearningPath learningPath;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    private Integer orderNumber;

    private String priority;

    private boolean completed = false;

    @Column(columnDefinition = "TEXT")
    private String reason;

    public LearningPathItem() {}

    public LearningPathItem(Long id, LearningPath learningPath, Course course, Integer orderNumber, String priority, boolean completed, String reason) {
        this.id = id;
        this.learningPath = learningPath;
        this.course = course;
        this.orderNumber = orderNumber;
        this.priority = priority;
        this.completed = completed;
        this.reason = reason;
    }

    public static LearningPathItemBuilder builder() {
        return new LearningPathItemBuilder();
    }

    public static class LearningPathItemBuilder {
        private Long id;
        private LearningPath learningPath;
        private Course course;
        private Integer orderNumber;
        private String priority;
        private boolean completed = false;
        private String reason;

        public LearningPathItemBuilder id(Long id) { this.id = id; return this; }
        public LearningPathItemBuilder learningPath(LearningPath learningPath) { this.learningPath = learningPath; return this; }
        public LearningPathItemBuilder course(Course course) { this.course = course; return this; }
        public LearningPathItemBuilder orderNumber(Integer orderNumber) { this.orderNumber = orderNumber; return this; }
        public LearningPathItemBuilder priority(String priority) { this.priority = priority; return this; }
        public LearningPathItemBuilder completed(boolean completed) { this.completed = completed; return this; }
        public LearningPathItemBuilder reason(String reason) { this.reason = reason; return this; }

        public LearningPathItem build() {
            return new LearningPathItem(id, learningPath, course, orderNumber, priority, completed, reason);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LearningPath getLearningPath() { return learningPath; }
    public void setLearningPath(LearningPath learningPath) { this.learningPath = learningPath; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public Integer getOrderNumber() { return orderNumber; }
    public void setOrderNumber(Integer orderNumber) { this.orderNumber = orderNumber; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
