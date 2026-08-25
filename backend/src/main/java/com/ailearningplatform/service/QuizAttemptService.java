package com.ailearningplatform.service;

import com.ailearningplatform.dto.QuizAttemptDTO;
import com.ailearningplatform.dto.SubmitQuizAttemptRequest;
import com.ailearningplatform.entity.*;
import com.ailearningplatform.exception.BadRequestException;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class QuizAttemptService {

    private final QuizAttemptRepository quizAttemptRepository;
    private final QuizRepository quizRepository;
    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;
    private final QuizAnswerRepository quizAnswerRepository;

    public QuizAttemptService(QuizAttemptRepository quizAttemptRepository, QuizRepository quizRepository,
                             UserRepository userRepository, QuestionRepository questionRepository,
                             QuizAnswerRepository quizAnswerRepository) {
        this.quizAttemptRepository = quizAttemptRepository;
        this.quizRepository = quizRepository;
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
        this.quizAnswerRepository = quizAnswerRepository;
    }

    @Transactional
    public QuizAttemptDTO startQuizAttempt(Long quizId, Long studentId) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setStudent(student);
        attempt.setAttemptDate(LocalDateTime.now());
        attempt.setScore(0);
        attempt.setTotalMarks(0);
        attempt.setPercentage(0.0);

        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);
        return mapToQuizAttemptDTO(savedAttempt);
    }

    @Transactional
    public QuizAttemptDTO submitQuizAttempt(Long attemptId, SubmitQuizAttemptRequest request) {
        QuizAttempt attempt = quizAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz attempt not found"));

        if (attempt.getScore() != null && attempt.getScore() > 0) {
            throw new BadRequestException("Quiz attempt is already completed");
        }

        // Save all answers and evaluate
        final int[] correctCount = {0};
        final int[] totalCount = {0};

        request.getAnswers().forEach((questionId, selectedChoice) -> {
            Question question = questionRepository.findById(questionId)
                    .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
            
            boolean isCorrect = question.getCorrectAnswer().equalsIgnoreCase(selectedChoice);
            if (isCorrect) {
                correctCount[0]++;
            }
            totalCount[0]++;

            QuizAnswer quizAnswer = new QuizAnswer();
            quizAnswer.setAttempt(attempt);
            quizAnswer.setQuestion(question);
            quizAnswer.setSelectedAnswer(selectedChoice);
            quizAnswer.setCorrect(isCorrect);
            quizAnswerRepository.save(quizAnswer);
        });

        int total = totalCount[0] > 0 ? totalCount[0] : 1;
        double pct = ((double) correctCount[0] / total) * 100.0;

        attempt.setScore(correctCount[0]);
        attempt.setTotalMarks(totalCount[0]);
        attempt.setPercentage(pct);

        QuizAttempt updatedAttempt = quizAttemptRepository.save(attempt);
        return mapToQuizAttemptDTO(updatedAttempt);
    }

    public QuizAttemptDTO getQuizAttemptById(Long attemptId) {
        QuizAttempt attempt = quizAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz attempt not found"));
        return mapToQuizAttemptDTO(attempt);
    }

    public List<QuizAttemptDTO> getStudentQuizAttempts(Long studentId, Long quizId) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        return quizAttemptRepository.findByQuizIdAndStudent(quizId, student)
                .stream()
                .map(this::mapToQuizAttemptDTO)
                .collect(Collectors.toList());
    }

    private QuizAttemptDTO mapToQuizAttemptDTO(QuizAttempt attempt) {
        return QuizAttemptDTO.builder()
                .id(attempt.getId())
                .studentId(attempt.getStudent().getId())
                .studentName(attempt.getStudent().getName())
                .quizId(attempt.getQuiz().getId())
                .quizName(attempt.getQuiz().getTitle())
                .score(attempt.getScore())
                .totalMarks(attempt.getTotalMarks())
                .percentage(attempt.getPercentage())
                .attemptDate(attempt.getAttemptDate())
                .build();
    }
}
