package com.ailearningplatform.service;

import com.ailearningplatform.dto.QuestionDTO;
import com.ailearningplatform.dto.CreateQuestionRequest;
import com.ailearningplatform.entity.Question;
import com.ailearningplatform.entity.Quiz;
import com.ailearningplatform.exception.BadRequestException;
import com.ailearningplatform.exception.ResourceNotFoundException;
import com.ailearningplatform.repository.QuestionRepository;
import com.ailearningplatform.repository.QuizRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;

    public QuestionService(QuestionRepository questionRepository, QuizRepository quizRepository) {
        this.questionRepository = questionRepository;
        this.quizRepository = quizRepository;
    }

    @Transactional
    public QuestionDTO createQuestion(CreateQuestionRequest request, Long userId) {
        Quiz quiz = quizRepository.findById(request.getQuizId())
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        if (!quiz.getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only add questions to quizzes in your own courses");
        }

        validateCorrectAnswer(request.getCorrectAnswer());

        Question question = Question.builder()
                .quiz(quiz)
                .questionText(request.getQuestionText())
                .optionA(request.getOptionA())
                .optionB(request.getOptionB())
                .optionC(request.getOptionC())
                .optionD(request.getOptionD())
                .correctAnswer(request.getCorrectAnswer())
                .explanation(request.getExplanation())
                .difficulty(request.getDifficulty())
                .build();

        Question savedQuestion = questionRepository.save(question);
        return mapToQuestionDTO(savedQuestion);
    }

    @Transactional
    public QuestionDTO updateQuestion(Long questionId, CreateQuestionRequest request, Long userId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));

        if (!question.getQuiz().getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only edit questions in quizzes in your own courses");
        }

        validateCorrectAnswer(request.getCorrectAnswer());

        question.setQuestionText(request.getQuestionText());
        question.setOptionA(request.getOptionA());
        question.setOptionB(request.getOptionB());
        question.setOptionC(request.getOptionC());
        question.setOptionD(request.getOptionD());
        question.setCorrectAnswer(request.getCorrectAnswer());
        question.setExplanation(request.getExplanation());
        question.setDifficulty(request.getDifficulty());

        Question updatedQuestion = questionRepository.save(question);
        return mapToQuestionDTO(updatedQuestion);
    }

    @Transactional
    public void deleteQuestion(Long questionId, Long userId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));

        if (!question.getQuiz().getCourse().getInstructor().getId().equals(userId)) {
            throw new BadRequestException("You can only delete questions from quizzes in your own courses");
        }

        questionRepository.delete(question);
    }

    public QuestionDTO getQuestionById(Long questionId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found"));
        return mapToQuestionDTO(question);
    }

    public List<QuestionDTO> getQuestionsByQuiz(Long quizId) {
        return questionRepository.findByQuizId(quizId)
                .stream()
                .map(this::mapToQuestionDTO)
                .collect(Collectors.toList());
    }

    private void validateCorrectAnswer(String correctAnswer) {
        if (!correctAnswer.matches("[A-D]")) {
            throw new BadRequestException("Correct answer must be A, B, C, or D");
        }
    }

    private QuestionDTO mapToQuestionDTO(Question question) {
        return QuestionDTO.builder()
                .id(question.getId())
                .quizId(question.getQuiz().getId())
                .questionText(question.getQuestionText())
                .optionA(question.getOptionA())
                .optionB(question.getOptionB())
                .optionC(question.getOptionC())
                .optionD(question.getOptionD())
                .correctAnswer(question.getCorrectAnswer())
                .explanation(question.getExplanation())
                .difficulty(question.getDifficulty())
                .build();
    }
}
