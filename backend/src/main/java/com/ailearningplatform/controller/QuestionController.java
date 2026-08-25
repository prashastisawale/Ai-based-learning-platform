package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.CreateQuestionRequest;
import com.ailearningplatform.dto.QuestionDTO;
import com.ailearningplatform.service.QuestionService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/questions")
@CrossOrigin("*")
public class QuestionController {

    @Autowired
    private QuestionService questionService;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @PostMapping
    public ResponseEntity<ApiResponse<QuestionDTO>> createQuestion(
            @RequestBody CreateQuestionRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        QuestionDTO questionDTO = questionService.createQuestion(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Question created successfully", questionDTO));
    }

    @PutMapping("/{questionId}")
    public ResponseEntity<ApiResponse<QuestionDTO>> updateQuestion(
            @PathVariable Long questionId,
            @RequestBody CreateQuestionRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        QuestionDTO questionDTO = questionService.updateQuestion(questionId, request, userId);
        return ResponseEntity.ok(ApiResponse.success("Question updated successfully", questionDTO));
    }

    @DeleteMapping("/{questionId}")
    public ResponseEntity<ApiResponse<String>> deleteQuestion(
            @PathVariable Long questionId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        questionService.deleteQuestion(questionId, userId);
        return ResponseEntity.ok(ApiResponse.success("Question deleted successfully", "Deleted"));
    }

    @GetMapping("/{questionId}")
    public ResponseEntity<ApiResponse<QuestionDTO>> getQuestionById(@PathVariable Long questionId) {
        QuestionDTO questionDTO = questionService.getQuestionById(questionId);
        return ResponseEntity.ok(ApiResponse.success("Question retrieved successfully", questionDTO));
    }

    @GetMapping("/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<List<QuestionDTO>>> getQuestionsByQuiz(@PathVariable Long quizId) {
        List<QuestionDTO> questions = questionService.getQuestionsByQuiz(quizId);
        return ResponseEntity.ok(ApiResponse.success("Questions retrieved successfully", questions));
    }
}
