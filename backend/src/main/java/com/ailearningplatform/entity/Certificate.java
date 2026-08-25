package com.ailearningplatform.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "certificates", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"student_id", "course_id"})
})
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false, unique = true)
    private String certificateNumber;

    private LocalDateTime issueDate;

    public Certificate() {}

    public Certificate(Long id, User student, Course course, String certificateNumber, LocalDateTime issueDate) {
        this.id = id;
        this.student = student;
        this.course = course;
        this.certificateNumber = certificateNumber;
        this.issueDate = issueDate;
    }

    public static CertificateBuilder builder() {
        return new CertificateBuilder();
    }

    public static class CertificateBuilder {
        private Long id;
        private User student;
        private Course course;
        private String certificateNumber;
        private LocalDateTime issueDate;

        public CertificateBuilder id(Long id) { this.id = id; return this; }
        public CertificateBuilder student(User student) { this.student = student; return this; }
        public CertificateBuilder course(Course course) { this.course = course; return this; }
        public CertificateBuilder certificateNumber(String certificateNumber) { this.certificateNumber = certificateNumber; return this; }
        public CertificateBuilder issueDate(LocalDateTime issueDate) { this.issueDate = issueDate; return this; }

        public Certificate build() {
            return new Certificate(id, student, course, certificateNumber, issueDate);
        }
    }

    @PrePersist
    protected void onCreate() {
        if (this.issueDate == null) {
            this.issueDate = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public Course getCourse() { return course; }
    public void setCourse(Course course) { this.course = course; }
    public String getCertificateNumber() { return certificateNumber; }
    public void setCertificateNumber(String certificateNumber) { this.certificateNumber = certificateNumber; }
    public LocalDateTime getIssueDate() { return issueDate; }
    public void setIssueDate(LocalDateTime issueDate) { this.issueDate = issueDate; }
}
