package com.ailearningplatform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

public class CreateQuizRequest {
    
    @NotBlank(message = "Quiz title is required")
    @Size(min = 3, max = 200, message = "Quiz title must be between 3 and 200 characters")
    private String title;
    
    @Size(max = 1000, message = "Quiz description must not exceed 1000 characters")
    private String description;
    
    @NotNull(message = "Course ID is required")
    private Long courseId;
    
    private Long moduleId;
    
    private String difficulty; // EASY, MEDIUM, HARD
    
    private Integer timeLimit; // in minutes

    public CreateQuizRequest() {}

    public CreateQuizRequest(String title, String description, Long courseId, Long moduleId, String difficulty, Integer timeLimit) {
        this.title = title;
        this.description = description;
        this.courseId = courseId;
        this.moduleId = moduleId;
        this.difficulty = difficulty;
        this.timeLimit = timeLimit;
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public Long getModuleId() { return moduleId; }
    public void setModuleId(Long moduleId) { this.moduleId = moduleId; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public Integer getTimeLimit() { return timeLimit; }
    public void setTimeLimit(Integer timeLimit) { this.timeLimit = timeLimit; }
}
