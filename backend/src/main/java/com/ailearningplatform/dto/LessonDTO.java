package com.ailearningplatform.dto;

public class LessonDTO {
    
    private Long id;
    private String title;
    private String description;
    private String content;
    private String videoUrl;
    private String pdfUrl;
    private Integer duration;
    private Integer orderNumber;
    private Long moduleId;

    public LessonDTO() {}

    public LessonDTO(Long id, String title, String description, String content, String videoUrl, String pdfUrl, 
                    Integer duration, Integer orderNumber, Long moduleId) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.content = content;
        this.videoUrl = videoUrl;
        this.pdfUrl = pdfUrl;
        this.duration = duration;
        this.orderNumber = orderNumber;
        this.moduleId = moduleId;
    }

    public static LessonDTOBuilder builder() {
        return new LessonDTOBuilder();
    }

    public static class LessonDTOBuilder {
        private Long id;
        private String title;
        private String description;
        private String content;
        private String videoUrl;
        private String pdfUrl;
        private Integer duration;
        private Integer orderNumber;
        private Long moduleId;

        public LessonDTOBuilder id(Long id) { this.id = id; return this; }
        public LessonDTOBuilder title(String title) { this.title = title; return this; }
        public LessonDTOBuilder description(String description) { this.description = description; return this; }
        public LessonDTOBuilder content(String content) { this.content = content; return this; }
        public LessonDTOBuilder videoUrl(String videoUrl) { this.videoUrl = videoUrl; return this; }
        public LessonDTOBuilder pdfUrl(String pdfUrl) { this.pdfUrl = pdfUrl; return this; }
        public LessonDTOBuilder duration(Integer duration) { this.duration = duration; return this; }
        public LessonDTOBuilder orderNumber(Integer orderNumber) { this.orderNumber = orderNumber; return this; }
        public LessonDTOBuilder moduleId(Long moduleId) { this.moduleId = moduleId; return this; }

        public LessonDTO build() {
            return new LessonDTO(id, title, description, content, videoUrl, pdfUrl, duration, orderNumber, moduleId);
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
    public Long getModuleId() { return moduleId; }
    public void setModuleId(Long moduleId) { this.moduleId = moduleId; }
}
