package com.ailearningplatform.dto;

public class QuizDTO {
    
    private Long id;
    private String title;
    private String description;
    private Long courseId;
    private String courseName;
    private Long moduleId;
    private String moduleName;
    private String difficulty;
    private Integer timeLimit;

    public QuizDTO() {}

    public QuizDTO(Long id, String title, String description, Long courseId, String courseName, 
                  Long moduleId, String moduleName, String difficulty, Integer timeLimit) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.courseId = courseId;
        this.courseName = courseName;
        this.moduleId = moduleId;
        this.moduleName = moduleName;
        this.difficulty = difficulty;
        this.timeLimit = timeLimit;
    }

    public static QuizDTOBuilder builder() {
        return new QuizDTOBuilder();
    }

    public static class QuizDTOBuilder {
        private Long id;
        private String title;
        private String description;
        private Long courseId;
        private String courseName;
        private Long moduleId;
        private String moduleName;
        private String difficulty;
        private Integer timeLimit;

        public QuizDTOBuilder id(Long id) { this.id = id; return this; }
        public QuizDTOBuilder title(String title) { this.title = title; return this; }
        public QuizDTOBuilder description(String description) { this.description = description; return this; }
        public QuizDTOBuilder courseId(Long courseId) { this.courseId = courseId; return this; }
        public QuizDTOBuilder courseName(String courseName) { this.courseName = courseName; return this; }
        public QuizDTOBuilder moduleId(Long moduleId) { this.moduleId = moduleId; return this; }
        public QuizDTOBuilder moduleName(String moduleName) { this.moduleName = moduleName; return this; }
        public QuizDTOBuilder difficulty(String difficulty) { this.difficulty = difficulty; return this; }
        public QuizDTOBuilder timeLimit(Integer timeLimit) { this.timeLimit = timeLimit; return this; }

        public QuizDTO build() {
            return new QuizDTO(id, title, description, courseId, courseName, moduleId, moduleName, difficulty, timeLimit);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public Long getModuleId() { return moduleId; }
    public void setModuleId(Long moduleId) { this.moduleId = moduleId; }
    public String getModuleName() { return moduleName; }
    public void setModuleName(String moduleName) { this.moduleName = moduleName; }
    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public Integer getTimeLimit() { return timeLimit; }
    public void setTimeLimit(Integer timeLimit) { this.timeLimit = timeLimit; }
}
