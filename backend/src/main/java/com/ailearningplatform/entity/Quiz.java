package com.ailearningplatform.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "quizzes")
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id")
    private Module module;

    private String difficulty;

    private Integer timeLimit;

    public Quiz() {}

    public Quiz(Long id, String title, String description, Course course, Module module, String difficulty, Integer timeLimit) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.course = course;
        this.module = module;
        this.difficulty = difficulty;
        this.timeLimit = timeLimit;
    }

    public static QuizBuilder builder() {
        return new QuizBuilder();
    }

    public static class QuizBuilder {
        private Long id;
        private String title;
        private String description;
        private Course course;
        private Module module;
        private String difficulty;
        private Integer timeLimit;

        public QuizBuilder id(Long id) { this.id = id; return this; }
        public QuizBuilder title(String title) { this.title = title; return this; }
        public QuizBuilder description(String description) { this.description = description; return this; }
        public QuizBuilder course(Course course) { this.course = course; return this; }
        public QuizBuilder module(Module module) { this.module = module; return this; }
        public QuizBuilder difficulty(String difficulty) { this.difficulty = difficulty; return this; }
        public QuizBuilder timeLimit(Integer timeLimit) { this.timeLimit = timeLimit; return this; }

        public Quiz build() {
            return new Quiz(id, title, description, course, module, difficulty, timeLimit);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public Integer getTimeLimit() { return timeLimit; }
    public void setTimeLimit(Integer timeLimit) { this.timeLimit = timeLimit; }
}
