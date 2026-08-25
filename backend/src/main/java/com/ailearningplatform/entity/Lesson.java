package com.ailearningplatform.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "lessons")
public class Lesson {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String content;

    private String videoUrl;

    private String pdfUrl;

    private Integer duration;

    private Integer orderNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id", nullable = false)
    private Module module;

    public Lesson() {}

    public Lesson(Long id, String title, String description, String content, String videoUrl, String pdfUrl, Integer duration, Integer orderNumber, Module module) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.content = content;
        this.videoUrl = videoUrl;
        this.pdfUrl = pdfUrl;
        this.duration = duration;
        this.orderNumber = orderNumber;
        this.module = module;
    }

    public static LessonBuilder builder() {
        return new LessonBuilder();
    }

    public static class LessonBuilder {
        private Long id;
        private String title;
        private String description;
        private String content;
        private String videoUrl;
        private String pdfUrl;
        private Integer duration;
        private Integer orderNumber;
        private Module module;

        public LessonBuilder id(Long id) { this.id = id; return this; }
        public LessonBuilder title(String title) { this.title = title; return this; }
        public LessonBuilder description(String description) { this.description = description; return this; }
        public LessonBuilder content(String content) { this.content = content; return this; }
        public LessonBuilder videoUrl(String videoUrl) { this.videoUrl = videoUrl; return this; }
        public LessonBuilder pdfUrl(String pdfUrl) { this.pdfUrl = pdfUrl; return this; }
        public LessonBuilder duration(Integer duration) { this.duration = duration; return this; }
        public LessonBuilder orderNumber(Integer orderNumber) { this.orderNumber = orderNumber; return this; }
        public LessonBuilder module(Module module) { this.module = module; return this; }

        public Lesson build() {
            return new Lesson(id, title, description, content, videoUrl, pdfUrl, duration, orderNumber, module);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public String getPdfUrl() { return pdfUrl; }
    public void setPdfUrl(String pdfUrl) { this.pdfUrl = pdfUrl; }
    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }
    public Integer getOrderNumber() { return orderNumber; }
    public void setOrderNumber(Integer orderNumber) { this.orderNumber = orderNumber; }
    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
}
