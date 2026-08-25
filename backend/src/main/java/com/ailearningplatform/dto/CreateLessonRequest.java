package com.ailearningplatform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CreateLessonRequest {
    
    @NotBlank(message = "Lesson title is required")
    @Size(min = 3, max = 200, message = "Lesson title must be between 3 and 200 characters")
    private String title;
    
    @Size(max = 1000, message = "Lesson description must not exceed 1000 characters")
    private String description;
    
    private String content;
    
    private String videoUrl;
    
    private String pdfUrl;
    
    private Integer duration; // in minutes
    
    private Integer orderNumber;

    public CreateLessonRequest() {}

    public CreateLessonRequest(String title, String description, String content, String videoUrl, 
                              String pdfUrl, Integer duration, Integer orderNumber) {
        this.title = title;
        this.description = description;
        this.content = content;
        this.videoUrl = videoUrl;
        this.pdfUrl = pdfUrl;
        this.duration = duration;
        this.orderNumber = orderNumber;
    }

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
}
