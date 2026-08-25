package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.CreateQuizRequest;
import com.ailearningplatform.dto.QuizDTO;
import com.ailearningplatform.service.QuizService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@CrossOrigin("*")
public class QuizController {

    @Autowired
    private QuizService quizService;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @PostMapping
    public ResponseEntity<ApiResponse<QuizDTO>> createQuiz(
            @RequestBody CreateQuizRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        QuizDTO quizDTO = quizService.createQuiz(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Quiz created successfully", quizDTO));
    }

    @PutMapping("/{quizId}")
    public ResponseEntity<ApiResponse<QuizDTO>> updateQuiz(
            @PathVariable Long quizId,
            @RequestBody CreateQuizRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        QuizDTO quizDTO = quizService.updateQuiz(quizId, request, userId);
        return ResponseEntity.ok(ApiResponse.success("Quiz updated successfully", quizDTO));
    }

    @DeleteMapping("/{quizId}")
    public ResponseEntity<ApiResponse<String>> deleteQuiz(
            @PathVariable Long quizId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        quizService.deleteQuiz(quizId, userId);
        return ResponseEntity.ok(ApiResponse.success("Quiz deleted successfully", "Deleted"));
    }

    @GetMapping("/{quizId}")
    public ResponseEntity<ApiResponse<QuizDTO>> getQuizById(@PathVariable Long quizId) {
        QuizDTO quizDTO = quizService.getQuizById(quizId);
        return ResponseEntity.ok(ApiResponse.success("Quiz retrieved successfully", quizDTO));
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<List<QuizDTO>>> getQuizzesByCourse(@PathVariable Long courseId) {
        List<QuizDTO> quizzes = quizService.getQuizzesByCourse(courseId);
        return ResponseEntity.ok(ApiResponse.success("Quizzes retrieved successfully", quizzes));
    }

    @GetMapping("/modules/{moduleId}")
    public ResponseEntity<ApiResponse<List<QuizDTO>>> getQuizzesByModule(@PathVariable Long moduleId) {
        List<QuizDTO> quizzes = quizService.getQuizzesByModule(moduleId);
        return ResponseEntity.ok(ApiResponse.success("Quizzes retrieved successfully", quizzes));
    }
}
