package com.ailearningplatform.dto;

public class UpdateLessonProgressRequest {

    private Boolean completed;
    private Double watchedPercentage;

    public UpdateLessonProgressRequest() {}

    public UpdateLessonProgressRequest(Boolean completed, Double watchedPercentage) {
        this.completed = completed;
        this.watchedPercentage = watchedPercentage;
    }

    public Boolean getCompleted() { return completed; }
    public void setCompleted(Boolean completed) { this.completed = completed; }
    public Double getWatchedPercentage() { return watchedPercentage; }
    public void setWatchedPercentage(Double watchedPercentage) { this.watchedPercentage = watchedPercentage; }
}
