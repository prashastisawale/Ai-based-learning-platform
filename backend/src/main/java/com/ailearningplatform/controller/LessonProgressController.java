package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.LessonProgressDTO;
import com.ailearningplatform.dto.UpdateLessonProgressRequest;
import com.ailearningplatform.service.LessonProgressService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/progress")
public class LessonProgressController {

    private final LessonProgressService lessonProgressService;
    private final JwtTokenUtil jwtTokenUtil;

    public LessonProgressController(LessonProgressService lessonProgressService, JwtTokenUtil jwtTokenUtil) {
        this.lessonProgressService = lessonProgressService;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    @PostMapping("/lessons/{lessonId}")
    public ResponseEntity<ApiResponse<LessonProgressDTO>> updateLessonProgress(
            @PathVariable Long lessonId,
            @RequestBody UpdateLessonProgressRequest request,
            HttpServletRequest httpRequest) {
        Long studentId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        LessonProgressDTO progress = lessonProgressService.updateLessonProgress(lessonId, request, studentId);
        return ResponseEntity.ok(ApiResponse.success("Lesson progress updated successfully", progress));
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<List<LessonProgressDTO>>> getCourseProgress(
            @PathVariable Long courseId,
            HttpServletRequest httpRequest) {
        Long studentId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        List<LessonProgressDTO> progressList = lessonProgressService.getStudentCourseProgress(courseId, studentId);
        return ResponseEntity.ok(ApiResponse.success("Course lesson progress retrieved", progressList));
    }

    @GetMapping("/lessons/{lessonId}")
    public ResponseEntity<ApiResponse<LessonProgressDTO>> getLessonProgress(
            @PathVariable Long lessonId,
            HttpServletRequest httpRequest) {
        Long studentId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        LessonProgressDTO progress = lessonProgressService.getLessonProgress(lessonId, studentId);
        return ResponseEntity.ok(ApiResponse.success("Lesson progress retrieved", progress));
    }
}
