package com.ailearningplatform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class CreateModuleRequest {
    
    @NotBlank(message = "Module title is required")
    @Size(min = 3, max = 200, message = "Module title must be between 3 and 200 characters")
    private String title;
    
    @Size(max = 1000, message = "Module description must not exceed 1000 characters")
    private String description;
    
    private Integer orderNumber;

    public CreateModuleRequest() {}

    public CreateModuleRequest(String title, String description, Integer orderNumber) {
        this.title = title;
        this.description = description;
        this.orderNumber = orderNumber;
    }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getOrderNumber() { return orderNumber; }
    public void setOrderNumber(Integer orderNumber) { this.orderNumber = orderNumber; }
}
