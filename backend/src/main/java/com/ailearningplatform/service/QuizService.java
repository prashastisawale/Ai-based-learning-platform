package com.ailearningplatform.service;

import com.ailearningplatform.dto.QuizDTO;
import com.ailearningplatform.dto.CreateQuizRequest;
import com.ailearningplatform.entity.Quiz;
import com.ailearningplatform.entity.Course;
import com.ailearningplatform.entity.Module;
import com.ailearningplatform.entity.User;
import com.ailearningplatform.entity.Role;
import com.ailearningplatform.exception.BadRequestException;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.QuizRepository;
import com.ailearningplatform.repository.CourseRepository;
import com.ailearningplatform.repository.ModuleRepository;
import com.ailearningplatform.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final CourseRepository courseRepository;
    private final ModuleRepository moduleRepository;
    private final UserRepository userRepository;

    public QuizService(QuizRepository quizRepository, CourseRepository courseRepository, ModuleRepository moduleRepository, UserRepository userRepository) {
        this.quizRepository = quizRepository;
        this.courseRepository = courseRepository;
        this.moduleRepository = moduleRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public QuizDTO createQuiz(CreateQuizRequest request, Long userId) {
        Course course = courseRepository.findById(request.getCourseId())
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !course.getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only create quizzes for your own courses");
        }

        Module module = null;
        if (request.getModuleId() != null) {
            module = moduleRepository.findById(request.getModuleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Module not found"));
        }

        Quiz quiz = Quiz.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .course(course)
                .module(module)
                .difficulty(request.getDifficulty())
                .timeLimit(request.getTimeLimit())
                .build();

        Quiz savedQuiz = quizRepository.save(quiz);
        return mapToQuizDTO(savedQuiz);
    }

    @Transactional
    public QuizDTO updateQuiz(Long quizId, CreateQuizRequest request, Long userId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !quiz.getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only edit quizzes in your own courses");
        }

        quiz.setTitle(request.getTitle());
        quiz.setDescription(request.getDescription());
        quiz.setDifficulty(request.getDifficulty());
        quiz.setTimeLimit(request.getTimeLimit());

        if (request.getModuleId() != null) {
            Module module = moduleRepository.findById(request.getModuleId())
                    .orElseThrow(() -> new ResourceNotFoundException("Module not found"));
            quiz.setModule(module);
        }

        Quiz updatedQuiz = quizRepository.save(quiz);
        return mapToQuizDTO(updatedQuiz);
    }

    @Transactional
    public void deleteQuiz(Long quizId, Long userId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.getRole().equals(Role.ADMIN) && !quiz.getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only delete quizzes from your own courses");
        }

        quizRepository.delete(quiz);
    }

    public QuizDTO getQuizById(Long quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));
        return mapToQuizDTO(quiz);
    }

    public List<QuizDTO> getQuizzesByCourse(Long courseId) {
        return quizRepository.findByCourseId(courseId)
                .stream()
                .map(this::mapToQuizDTO)
                .collect(Collectors.toList());
    }

    public List<QuizDTO> getQuizzesByModule(Long moduleId) {
        return quizRepository.findByModuleId(moduleId)
                .stream()
                .map(this::mapToQuizDTO)
                .collect(Collectors.toList());
    }

    private QuizDTO mapToQuizDTO(Quiz quiz) {
        return QuizDTO.builder()
                .id(quiz.getId())
                .title(quiz.getTitle())
                .description(quiz.getDescription())
                .courseId(quiz.getCourse().getId())
                .courseName(quiz.getCourse().getTitle())
                .moduleId(quiz.getModule() != null ? quiz.getModule().getId() : null)
                .moduleName(quiz.getModule() != null ? quiz.getModule().getTitle() : null)
                .difficulty(quiz.getDifficulty())
                .timeLimit(quiz.getTimeLimit())
                .build();
    }
}
