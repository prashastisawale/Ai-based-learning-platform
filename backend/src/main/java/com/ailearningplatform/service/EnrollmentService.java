package com.ailearningplatform.service;

import com.ailearningplatform.dto.EnrollmentDTO;
import com.ailearningplatform.entity.Enrollment;
import com.ailearningplatform.entity.Course;
import com.ailearningplatform.entity.User;
import com.ailearningplatform.exception.BadRequestException;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.EnrollmentRepository;
import com.ailearningplatform.repository.CourseRepository;
import com.ailearningplatform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public EnrollmentService(EnrollmentRepository enrollmentRepository, CourseRepository courseRepository, UserRepository userRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public EnrollmentDTO enrollInCourse(Long courseId, Long studentId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        if (!course.isPublished()) {
            throw new BadRequestException("Cannot enroll in unpublished course");
        }

        if (enrollmentRepository.existsByStudentAndCourse(student, course)) {
            throw new BadRequestException("Student is already enrolled in this course");
        }

        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .course(course)
                .enrollmentDate(LocalDateTime.now())
                .completionPercentage(0.0)
                .completed(false)
                .build();

        Enrollment savedEnrollment = enrollmentRepository.save(enrollment);
        return mapToEnrollmentDTO(savedEnrollment);
    }

    @Transactional
    public void unenrollFromCourse(Long enrollmentId, Long userId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));

        if (!enrollment.getStudent().getId().equals(userId)) {
            throw new BadRequestException("You can only unenroll yourself from courses");
        }

        enrollmentRepository.delete(enrollment);
    }

    @Transactional
    public EnrollmentDTO updateProgress(Long enrollmentId, Double completionPercentage) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));

        enrollment.setCompletionPercentage(Math.min(completionPercentage, 100.0));

        if (completionPercentage >= 100.0) {
            enrollment.setCompleted(true);
            enrollment.setCompletedAt(LocalDateTime.now());
        }

        Enrollment updatedEnrollment = enrollmentRepository.save(enrollment);
        return mapToEnrollmentDTO(updatedEnrollment);
    }

    public EnrollmentDTO getEnrollmentById(Long enrollmentId) {
        Enrollment enrollment = enrollmentRepository.findById(enrollmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Enrollment not found"));
        return mapToEnrollmentDTO(enrollment);
    }

    public List<EnrollmentDTO> getStudentEnrollments(Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        
        return enrollmentRepository.findByStudent(student)
                .stream()
                .map(this::mapToEnrollmentDTO)
                .collect(Collectors.toList());
    }

    public List<EnrollmentDTO> getCourseEnrollments(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        
        return enrollmentRepository.findByCourse(course)
                .stream()
                .map(this::mapToEnrollmentDTO)
                .collect(Collectors.toList());
    }

    private EnrollmentDTO mapToEnrollmentDTO(Enrollment enrollment) {
        return EnrollmentDTO.builder()
                .id(enrollment.getId())
                .studentId(enrollment.getStudent().getId())
                .studentName(enrollment.getStudent().getName())
                .courseId(enrollment.getCourse().getId())
                .courseName(enrollment.getCourse().getTitle())
                .enrollmentDate(enrollment.getEnrollmentDate())
                .completionPercentage(enrollment.getCompletionPercentage())
                .completed(enrollment.isCompleted())
                .completedAt(enrollment.getCompletedAt())
                .build();
    }
}
