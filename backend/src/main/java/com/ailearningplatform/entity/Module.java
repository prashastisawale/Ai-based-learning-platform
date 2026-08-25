package com.ailearningplatform.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "modules")
public class Module {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Integer orderNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    public Module() {}

    public Module(Long id, String title, String description, Integer orderNumber, Course course) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.orderNumber = orderNumber;
        this.course = course;
    }

    public static ModuleBuilder builder() {
        return new ModuleBuilder();
    }

    public static class ModuleBuilder {
        private Long id;
        private String title;
        private String description;
        private Integer orderNumber;
        private Course course;

        public ModuleBuilder id(Long id) { this.id = id; return this; }
        public ModuleBuilder title(String title) { this.title = title; return this; }
        public ModuleBuilder description(String description) { this.description = description; return this; }
        public ModuleBuilder orderNumber(Integer orderNumber) { this.orderNumber = orderNumber; return this; }
        public ModuleBuilder course(Course course) { this.course = course; return this; }

        public Module build() {
            return new Module(id, title, description, orderNumber, course);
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
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
}
