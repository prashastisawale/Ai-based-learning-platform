package com.ailearningplatform.dto;

import java.time.LocalDateTime;

public class LessonProgressDTO {

    private Long id;
    private Long studentId;
    private String studentName;
    private Long lessonId;
    private String lessonTitle;
    private boolean completed;
    private Double watchedPercentage;
    private LocalDateTime lastAccessedAt;

    public LessonProgressDTO() {}

    public LessonProgressDTO(Long id, Long studentId, String studentName, Long lessonId, String lessonTitle,
                             boolean completed, Double watchedPercentage, LocalDateTime lastAccessedAt) {
        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.lessonId = lessonId;
        this.lessonTitle = lessonTitle;
        this.completed = completed;
        this.watchedPercentage = watchedPercentage != null ? watchedPercentage : 0.0;
        this.lastAccessedAt = lastAccessedAt;
    }

    public static LessonProgressDTOBuilder builder() {
        return new LessonProgressDTOBuilder();
    }

    public static class LessonProgressDTOBuilder {
        private Long id;
        private Long studentId;
        private String studentName;
        private Long lessonId;
        private String lessonTitle;
        private boolean completed;
        private Double watchedPercentage = 0.0;
        private LocalDateTime lastAccessedAt;

        public LessonProgressDTOBuilder id(Long id) { this.id = id; return this; }
        public LessonProgressDTOBuilder studentId(Long studentId) { this.studentId = studentId; return this; }
        public LessonProgressDTOBuilder studentName(String studentName) { this.studentName = studentName; return this; }
        public LessonProgressDTOBuilder lessonId(Long lessonId) { this.lessonId = lessonId; return this; }
        public LessonProgressDTOBuilder lessonTitle(String lessonTitle) { this.lessonTitle = lessonTitle; return this; }
        public LessonProgressDTOBuilder completed(boolean completed) { this.completed = completed; return this; }
        public LessonProgressDTOBuilder watchedPercentage(Double watchedPercentage) { this.watchedPercentage = watchedPercentage; return this; }
        public LessonProgressDTOBuilder lastAccessedAt(LocalDateTime lastAccessedAt) { this.lastAccessedAt = lastAccessedAt; return this; }

        public LessonProgressDTO build() {
            return new LessonProgressDTO(id, studentId, studentName, lessonId, lessonTitle, completed, watchedPercentage, lastAccessedAt);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public Long getLessonId() { return lessonId; }
    public void setLessonId(Long lessonId) { this.lessonId = lessonId; }
    public String getLessonTitle() { return lessonTitle; }
    public void setLessonTitle(String lessonTitle) { this.lessonTitle = lessonTitle; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public Double getWatchedPercentage() { return watchedPercentage; }
    public void setWatchedPercentage(Double watchedPercentage) { this.watchedPercentage = watchedPercentage; }
    public LocalDateTime getLastAccessedAt() { return lastAccessedAt; }
    public void setLastAccessedAt(LocalDateTime lastAccessedAt) { this.lastAccessedAt = lastAccessedAt; }
}
