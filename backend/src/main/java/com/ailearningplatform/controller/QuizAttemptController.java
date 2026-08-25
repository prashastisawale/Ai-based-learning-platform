package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.QuizAttemptDTO;
import com.ailearningplatform.dto.SubmitQuizAttemptRequest;
import com.ailearningplatform.service.QuizAttemptService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quiz-attempts")
@CrossOrigin("*")
public class QuizAttemptController {

    @Autowired
    private QuizAttemptService quizAttemptService;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @PostMapping("/start/{quizId}")
    public ResponseEntity<ApiResponse<QuizAttemptDTO>> startQuizAttempt(
            @PathVariable Long quizId,
            HttpServletRequest httpRequest) {
        Long studentId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        QuizAttemptDTO attemptDTO = quizAttemptService.startQuizAttempt(quizId, studentId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Quiz attempt started", attemptDTO));
    }

    @PostMapping("/{attemptId}/submit")
    public ResponseEntity<ApiResponse<QuizAttemptDTO>> submitQuizAttempt(
            @PathVariable Long attemptId,
            @RequestBody SubmitQuizAttemptRequest request,
            HttpServletRequest httpRequest) {
        Long studentId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        QuizAttemptDTO attemptDTO = quizAttemptService.submitQuizAttempt(attemptId, request);
        return ResponseEntity.ok(ApiResponse.success("Quiz submitted successfully", attemptDTO));
    }

    @GetMapping("/{attemptId}")
    public ResponseEntity<ApiResponse<QuizAttemptDTO>> getQuizAttemptById(@PathVariable Long attemptId) {
        QuizAttemptDTO attemptDTO = quizAttemptService.getQuizAttemptById(attemptId);
        return ResponseEntity.ok(ApiResponse.success("Quiz attempt retrieved", attemptDTO));
    }

    @GetMapping("/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<List<QuizAttemptDTO>>> getStudentQuizAttempts(
            @PathVariable Long quizId,
            HttpServletRequest httpRequest) {
        Long studentId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        List<QuizAttemptDTO> attempts = quizAttemptService.getStudentQuizAttempts(studentId, quizId);
        return ResponseEntity.ok(ApiResponse.success("Quiz attempts retrieved", attempts));
    }
}
