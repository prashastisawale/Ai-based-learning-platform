package com.ailearningplatform.service;

import com.ailearningplatform.dto.LessonDTO;
import com.ailearningplatform.dto.CreateLessonRequest;
import com.ailearningplatform.entity.Lesson;
import com.ailearningplatform.entity.Module;
import com.ailearningplatform.entity.User;
import com.ailearningplatform.entity.Role;
import com.ailearningplatform.exception.BadRequestException;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.LessonRepository;
import com.ailearningplatform.repository.ModuleRepository;
import com.ailearningplatform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class LessonService {

    private final LessonRepository lessonRepository;
    private final ModuleRepository moduleRepository;
    private final UserRepository userRepository;

    public LessonService(LessonRepository lessonRepository, ModuleRepository moduleRepository, UserRepository userRepository) {
        this.lessonRepository = lessonRepository;
        this.moduleRepository = moduleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public LessonDTO createLesson(Long moduleId, CreateLessonRequest request, Long userId) {
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !module.getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only add lessons to modules in your own courses");
        }

        Lesson lesson = Lesson.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .content(request.getContent())
                .videoUrl(request.getVideoUrl())
                .pdfUrl(request.getPdfUrl())
                .duration(request.getDuration())
                .orderNumber(request.getOrderNumber())
                .module(module)
                .build();

        Lesson savedLesson = lessonRepository.save(lesson);
        return mapToLessonDTO(savedLesson);
    }

    @Transactional
    public LessonDTO updateLesson(Long lessonId, CreateLessonRequest request, Long userId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !lesson.getModule().getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only edit lessons in your own courses");
        }

        lesson.setTitle(request.getTitle());
        lesson.setDescription(request.getDescription());
        lesson.setContent(request.getContent());
        lesson.setVideoUrl(request.getVideoUrl());
        lesson.setPdfUrl(request.getPdfUrl());
        lesson.setDuration(request.getDuration());
        lesson.setOrderNumber(request.getOrderNumber());

        Lesson updatedLesson = lessonRepository.save(lesson);
        return mapToLessonDTO(updatedLesson);
    }

    @Transactional
    public void deleteLesson(Long lessonId, Long userId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !lesson.getModule().getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only delete lessons from your own courses");
        }

        lessonRepository.delete(lesson);
    }

    public LessonDTO getLessonById(Long lessonId) {
        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson not found"));
        return mapToLessonDTO(lesson);
    }

    public List<LessonDTO> getLessonsByModule(Long moduleId) {
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));
        
        return lessonRepository.findByModule(module)
                .stream()
                .map(this::mapToLessonDTO)
                .collect(Collectors.toList());
    }

    private LessonDTO mapToLessonDTO(Lesson lesson) {
        return LessonDTO.builder()
                .id(lesson.getId())
                .title(lesson.getTitle())
                .description(lesson.getDescription())
                .content(lesson.getContent())
                .videoUrl(lesson.getVideoUrl())
                .pdfUrl(lesson.getPdfUrl())
                .duration(lesson.getDuration())
                .orderNumber(lesson.getOrderNumber())
                .moduleId(lesson.getModule().getId())
                .build();
    }
}
