package com.ailearningplatform.service;

import com.ailearningplatform.dto.ModuleDTO;
import com.ailearningplatform.dto.CreateModuleRequest;
import com.ailearningplatform.entity.Module;
import com.ailearningplatform.entity.Course;
import com.ailearningplatform.entity.User;
import com.ailearningplatform.entity.Role;
import com.ailearningplatform.exception.BadRequestException;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.ModuleRepository;
import com.ailearningplatform.repository.CourseRepository;
import com.ailearningplatform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ModuleService {

    private final ModuleRepository moduleRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public ModuleService(ModuleRepository moduleRepository, CourseRepository courseRepository, UserRepository userRepository) {
        this.moduleRepository = moduleRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ModuleDTO createModule(Long courseId, CreateModuleRequest request, Long userId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !course.getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only add modules to your own courses");
        }

        Module module = Module.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .orderNumber(request.getOrderNumber())
                .course(course)
                .build();

        Module savedModule = moduleRepository.save(module);
        return mapToModuleDTO(savedModule);
    }

    @Transactional
    public ModuleDTO updateModule(Long moduleId, CreateModuleRequest request, Long userId) {
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !module.getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only edit modules in your own courses");
        }

        module.setTitle(request.getTitle());
        module.setDescription(request.getDescription());
        module.setOrderNumber(request.getOrderNumber());

        Module updatedModule = moduleRepository.save(module);
        return mapToModuleDTO(updatedModule);
    }

    @Transactional
    public void deleteModule(Long moduleId, Long userId) {
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !module.getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only delete modules from your own courses");
        }

        moduleRepository.delete(module);
    }

    public ModuleDTO getModuleById(Long moduleId) {
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module not found"));
        return mapToModuleDTO(module);
    }

    public List<ModuleDTO> getModulesByCourse(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        
        return moduleRepository.findByCourse(course)
                .stream()
                .map(this::mapToModuleDTO)
                .collect(Collectors.toList());
    }

    private ModuleDTO mapToModuleDTO(Module module) {
        return ModuleDTO.builder()
                .id(module.getId())
                .title(module.getTitle())
                .description(module.getDescription())
                .orderNumber(module.getOrderNumber())
                .courseId(module.getCourse().getId())
                .build();
    }
}
