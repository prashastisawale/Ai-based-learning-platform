package com.ailearningplatform.dto;

public class CategoryDTO {
    
    private Long id;
    private String name;
    private String description;

    public CategoryDTO() {}

    public CategoryDTO(Long id, String name, String description) {
        this.id = id;
        this.name = name;
        this.description = description;
    }

    public static CategoryDTOBuilder builder() {
        return new CategoryDTOBuilder();
    }

    public static class CategoryDTOBuilder {
        private Long id;
        private String name;
        private String description;

        public CategoryDTOBuilder id(Long id) { this.id = id; return this; }
        public CategoryDTOBuilder name(String name) { this.name = name; return this; }
        public CategoryDTOBuilder description(String description) { this.description = description; return this; }

        public CategoryDTO build() {
            return new CategoryDTO(id, name, description);
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
