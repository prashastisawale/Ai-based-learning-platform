package com.ailearningplatform.dto;

import java.time.LocalDateTime;

public class EnrollmentDTO {
    
    private Long id;
    private Long studentId;
    private String studentName;
    private Long courseId;
    private String courseName;
    private LocalDateTime enrollmentDate;
    private Double completionPercentage;
    private boolean completed;
    private LocalDateTime completedAt;

    public EnrollmentDTO() {}

    public EnrollmentDTO(Long id, Long studentId, String studentName, Long courseId, String courseName, 
                         LocalDateTime enrollmentDate, Double completionPercentage, boolean completed, LocalDateTime completedAt) {
        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.courseId = courseId;
        this.courseName = courseName;
        this.enrollmentDate = enrollmentDate;
        this.completionPercentage = completionPercentage;
        this.completed = completed;
        this.completedAt = completedAt;
    }

    public static EnrollmentDTOBuilder builder() {
        return new EnrollmentDTOBuilder();
    }

    public static class EnrollmentDTOBuilder {
        private Long id;
        private Long studentId;
        private String studentName;
        private Long courseId;
        private String courseName;
        private LocalDateTime enrollmentDate;
        private Double completionPercentage;
        private boolean completed;
        private LocalDateTime completedAt;

        public EnrollmentDTOBuilder id(Long id) { this.id = id; return this; }
        public EnrollmentDTOBuilder studentId(Long studentId) { this.studentId = studentId; return this; }
        public EnrollmentDTOBuilder studentName(String studentName) { this.studentName = studentName; return this; }
        public EnrollmentDTOBuilder courseId(Long courseId) { this.courseId = courseId; return this; }
        public EnrollmentDTOBuilder courseName(String courseName) { this.courseName = courseName; return this; }
        public EnrollmentDTOBuilder enrollmentDate(LocalDateTime enrollmentDate) { this.enrollmentDate = enrollmentDate; return this; }
        public EnrollmentDTOBuilder completionPercentage(Double completionPercentage) { this.completionPercentage = completionPercentage; return this; }
        public EnrollmentDTOBuilder completed(boolean completed) { this.completed = completed; return this; }
        public EnrollmentDTOBuilder completedAt(LocalDateTime completedAt) { this.completedAt = completedAt; return this; }

        public EnrollmentDTO build() {
            return new EnrollmentDTO(id, studentId, studentName, courseId, courseName, enrollmentDate, 
                                    completionPercentage, completed, completedAt);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public LocalDateTime getEnrollmentDate() { return enrollmentDate; }
    public void setEnrollmentDate(LocalDateTime enrollmentDate) { this.enrollmentDate = enrollmentDate; }
    public Double getCompletionPercentage() { return completionPercentage; }
    public void setCompletionPercentage(Double completionPercentage) { this.completionPercentage = completionPercentage; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
}
