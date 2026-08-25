package com.ailearningplatform.dto;

public class ModuleDTO {
    
    private Long id;
    private String title;
    private String description;
    private Integer orderNumber;
    private Long courseId;

    public ModuleDTO() {}

    public ModuleDTO(Long id, String title, String description, Integer orderNumber, Long courseId) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.orderNumber = orderNumber;
        this.courseId = courseId;
    }

    public static ModuleDTOBuilder builder() {
        return new ModuleDTOBuilder();
    }

    public static class ModuleDTOBuilder {
        private Long id;
        private String title;
        private String description;
        private Integer orderNumber;
        private Long courseId;

        public ModuleDTOBuilder id(Long id) { this.id = id; return this; }
        public ModuleDTOBuilder title(String title) { this.title = title; return this; }
        public ModuleDTOBuilder description(String description) { this.description = description; return this; }
        public ModuleDTOBuilder orderNumber(Integer orderNumber) { this.orderNumber = orderNumber; return this; }
        public ModuleDTOBuilder courseId(Long courseId) { this.courseId = courseId; return this; }

        public ModuleDTO build() {
            return new ModuleDTO(id, title, description, orderNumber, courseId);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getOrderNumber() { return orderNumber; }
    public void setOrderNumber(Integer orderNumber) { this.orderNumber = orderNumber; }
    public Long getCourseId() { return courseId; }
    public void setCourseId(Long courseId) { this.courseId = courseId; }
}
