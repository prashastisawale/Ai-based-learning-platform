package com.ailearningplatform.dto;

import java.time.LocalDateTime;

public class CourseDTO {
    
    private Long id;
    private String title;
    private String description;
    private String thumbnail;
    private String difficultyLevel;
    private Integer duration;
    private Long instructorId;
    private String instructorName;
    private Long categoryId;
    private String categoryName;
    private boolean published;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public CourseDTO() {}

    public CourseDTO(Long id, String title, String description, String thumbnail, String difficultyLevel, 
                     Integer duration, Long instructorId, String instructorName, Long categoryId, 
                     String categoryName, boolean published, LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.thumbnail = thumbnail;
        this.difficultyLevel = difficultyLevel;
        this.duration = duration;
        this.instructorId = instructorId;
        this.instructorName = instructorName;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.published = published;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static CourseDTOBuilder builder() {
        return new CourseDTOBuilder();
    }

    public static class CourseDTOBuilder {
        private Long id;
        private String title;
        private String description;
        private String thumbnail;
        private String difficultyLevel;
        private Integer duration;
        private Long instructorId;
        private String instructorName;
        private Long categoryId;
        private String categoryName;
        private boolean published;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public CourseDTOBuilder id(Long id) { this.id = id; return this; }
        public CourseDTOBuilder title(String title) { this.title = title; return this; }
        public CourseDTOBuilder description(String description) { this.description = description; return this; }
        public CourseDTOBuilder thumbnail(String thumbnail) { this.thumbnail = thumbnail; return this; }
        public CourseDTOBuilder difficultyLevel(String difficultyLevel) { this.difficultyLevel = difficultyLevel; return this; }
        public CourseDTOBuilder duration(Integer duration) { this.duration = duration; return this; }
        public CourseDTOBuilder instructorId(Long instructorId) { this.instructorId = instructorId; return this; }
        public CourseDTOBuilder instructorName(String instructorName) { this.instructorName = instructorName; return this; }
        public CourseDTOBuilder categoryId(Long categoryId) { this.categoryId = categoryId; return this; }
        public CourseDTOBuilder categoryName(String categoryName) { this.categoryName = categoryName; return this; }
        public CourseDTOBuilder published(boolean published) { this.published = published; return this; }
        public CourseDTOBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public CourseDTOBuilder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }

        public CourseDTO build() {
            return new CourseDTO(id, title, description, thumbnail, difficultyLevel, duration, 
                                instructorId, instructorName, categoryId, categoryName, published, 
                                createdAt, updatedAt);
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getThumbnail() { return thumbnail; }
    public void setThumbnail(String thumbnail) { this.thumbnail = thumbnail; }
    public String getDifficultyLevel() { return difficultyLevel; }
    public void setDifficultyLevel(String difficultyLevel) { this.difficultyLevel = difficultyLevel; }
    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }
    public Long getInstructorId() { return instructorId; }
    public void setInstructorId(Long instructorId) { this.instructorId = instructorId; }
    public String getInstructorName() { return instructorName; }
    public void setInstructorName(String instructorName) { this.instructorName = instructorName; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
