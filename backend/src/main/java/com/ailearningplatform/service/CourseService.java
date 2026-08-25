package com.ailearningplatform.service;

import com.ailearningplatform.dto.CourseDTO;
import com.ailearningplatform.dto.CreateCourseRequest;
import com.ailearningplatform.entity.Course;
import com.ailearningplatform.entity.Category;
import com.ailearningplatform.entity.User;
import com.ailearningplatform.entity.Role;
import com.ailearningplatform.exception.BadRequestException;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.CourseRepository;
import com.ailearningplatform.repository.CategoryRepository;
import com.ailearningplatform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public CourseService(CourseRepository courseRepository, CategoryRepository categoryRepository, UserRepository userRepository) {
        this.courseRepository = courseRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CourseDTO createCourse(CreateCourseRequest request, Long instructorId) {
        User instructor = userRepository.findById(instructorId)
                .orElseThrow(() -> new ResourceNotFoundException("Instructor not found"));

        if (!instructor.getRole().equals(Role.INSTRUCTOR) && !instructor.getRole().equals(Role.ADMIN)) {
            throw new BadRequestException("Only instructors or admins can create courses");
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        }

        Course course = Course.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .thumbnail(request.getThumbnail())
                .difficultyLevel(request.getDifficultyLevel())
                .duration(request.getDuration())
                .instructor(instructor)
                .category(category)
                .published(false)
                .build();

        Course savedCourse = courseRepository.save(course);
        return mapToCourseDTO(savedCourse);
    }

    @Transactional
    public CourseDTO updateCourse(Long courseId, CreateCourseRequest request, Long userId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !course.getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only edit your own courses");
        }

        course.setTitle(request.getTitle());
        course.setDescription(request.getDescription());
        course.setThumbnail(request.getThumbnail());
        course.setDifficultyLevel(request.getDifficultyLevel());
        course.setDuration(request.getDuration());

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            course.setCategory(category);
        }

        Course updatedCourse = courseRepository.save(course);
        return mapToCourseDTO(updatedCourse);
    }

    @Transactional
    public void deleteCourse(Long courseId, Long userId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !course.getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only delete your own courses");
        }

        courseRepository.delete(course);
    }

    @Transactional
    public CourseDTO publishCourse(Long courseId, Long userId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !course.getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only publish your own courses");
        }

        course.setPublished(true);
        Course updatedCourse = courseRepository.save(course);
        return mapToCourseDTO(updatedCourse);
    }

    @Transactional
    public CourseDTO unpublishCourse(Long courseId, Long userId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !course.getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only unpublish your own courses");
        }

        course.setPublished(false);
        Course updatedCourse = courseRepository.save(course);
        return mapToCourseDTO(updatedCourse);
    }

    public CourseDTO getCourseById(Long courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
        return mapToCourseDTO(course);
    }

    public List<CourseDTO> getAllPublishedCourses() {
        return courseRepository.findByPublishedTrue()
                .stream()
                .map(this::mapToCourseDTO)
                .collect(Collectors.toList());
    }

    public List<CourseDTO> getCoursesByInstructor(Long instructorId) {
        User instructor = userRepository.findById(instructorId)
                .orElseThrow(() -> new ResourceNotFoundException("Instructor not found"));
        return courseRepository.findByInstructor(instructor)
                .stream()
                .map(this::mapToCourseDTO)
                .collect(Collectors.toList());
    }

    public List<CourseDTO> getCoursesByCategory(Long categoryId) {
        return courseRepository.findByCategoryIdAndPublishedTrue(categoryId)
                .stream()
                .map(this::mapToCourseDTO)
                .collect(Collectors.toList());
    }

    public List<CourseDTO> searchCourses(String query) {
        return courseRepository.searchCourses(query)
                .stream()
                .map(this::mapToCourseDTO)
                .collect(Collectors.toList());
    }

    private CourseDTO mapToCourseDTO(Course course) {
        return CourseDTO.builder()
                .id(course.getId())
                .title(course.getTitle())
                .description(course.getDescription())
                .thumbnail(course.getThumbnail())
                .difficultyLevel(course.getDifficultyLevel())
                .duration(course.getDuration())
                .instructorId(course.getInstructor().getId())
                .instructorName(course.getInstructor().getName())
                .categoryId(course.getCategory() != null ? course.getCategory().getId() : null)
                .categoryName(course.getCategory() != null ? course.getCategory().getName() : null)
                .published(course.isPublished())
                .createdAt(course.getCreatedAt())
                .updatedAt(course.getUpdatedAt())
                .build();
    }
}
