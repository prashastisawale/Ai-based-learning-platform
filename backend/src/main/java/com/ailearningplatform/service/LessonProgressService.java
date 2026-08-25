package com.ailearningplatform.service;

import com.ailearningplatform.dto.LessonProgressDTO;
import com.ailearningplatform.dto.UpdateLessonProgressRequest;
import com.ailearningplatform.entity.*;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class LessonProgressService {

    private final LessonProgressRepository lessonProgressRepository;
    private final LessonRepository lessonRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public LessonProgressService(LessonProgressRepository lessonProgressRepository,
                                 LessonRepository lessonRepository,
                                 UserRepository userRepository,
                                 EnrollmentRepository enrollmentRepository) {
        this.lessonProgressRepository = lessonProgressRepository;
        this.lessonRepository = lessonRepository;
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    @Transactional
    public LessonProgressDTO updateLessonProgress(Long lessonId, UpdateLessonProgressRequest request, Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));

        Optional<LessonProgress> existingProgress = lessonProgressRepository.findByStudentAndLesson(student, lesson);

        LessonProgress progress;
        if (existingProgress.isPresent()) {
            progress = existingProgress.get();
            if (request.getCompleted() != null) {
                progress.setCompleted(request.getCompleted());
            }
            if (request.getWatchedPercentage() != null) {
                progress.setWatchedPercentage(request.getWatchedPercentage());
            }
            progress.setLastAccessedAt(LocalDateTime.now());
        } else {
            boolean completed = request.getCompleted() != null ? request.getCompleted() : false;
            Double watchedPct = request.getWatchedPercentage() != null ? request.getWatchedPercentage() : 0.0;
            progress = LessonProgress.builder()
                    .student(student)
                    .lesson(lesson)
                    .completed(completed)
                    .watchedPercentage(watchedPct)
                    .lastAccessedAt(LocalDateTime.now())
                    .build();
        }

        LessonProgress savedProgress = lessonProgressRepository.save(progress);

        // Update overall course enrollment progress if student is enrolled
        if (lesson.getModule() != null && lesson.getModule().getCourse() != null) {
            Course course = lesson.getModule().getCourse();
            Optional<Enrollment> enrollmentOpt = enrollmentRepository.findByStudentAndCourse(student, course);
            if (enrollmentOpt.isPresent()) {
                Enrollment enrollment = enrollmentOpt.get();
                long completedCount = lessonProgressRepository.countCompletedLessonsByStudentAndCourse(studentId, course.getId());
                long totalLessons = lessonRepository.countLessonsByCourseId(course.getId());
                if (totalLessons > 0) {
                    double percentage = ((double) completedCount / totalLessons) * 100.0;
                    enrollment.setCompletionPercentage(Math.min(percentage, 100.0));
                    if (percentage >= 100.0) {
                        enrollment.setCompleted(true);
                        if (enrollment.getCompletedAt() == null) {
                            enrollment.setCompletedAt(LocalDateTime.now());
                        }
                    }
                    enrollmentRepository.save(enrollment);
                }
            }
        }

        return mapToDTO(savedProgress);
    }

    public List<LessonProgressDTO> getStudentCourseProgress(Long courseId, Long studentId) {
        return lessonProgressRepository.findByStudentIdAndCourseId(studentId, courseId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public LessonProgressDTO getLessonProgress(Long lessonId, Long studentId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));

        Optional<LessonProgress> progressOpt = lessonProgressRepository.findByStudentAndLesson(student, lesson);
        if (progressOpt.isPresent()) {
            return mapToDTO(progressOpt.get());
        }

        return LessonProgressDTO.builder()
                .studentId(studentId)
                .studentName(student.getName())
                .lessonId(lessonId)
                .lessonTitle(lesson.getTitle())
                .completed(false)
                .watchedPercentage(0.0)
                .build();
    }

    private LessonProgressDTO mapToDTO(LessonProgress progress) {
        return LessonProgressDTO.builder()
                .id(progress.getId())
                .studentId(progress.getStudent().getId())
                .studentName(progress.getStudent().getName())
                .lessonId(progress.getLesson().getId())
                .lessonTitle(progress.getLesson().getTitle())
                .completed(progress.isCompleted())
                .watchedPercentage(progress.getWatchedPercentage())
                .lastAccessedAt(progress.getLastAccessedAt())
                .build();
    }
}
