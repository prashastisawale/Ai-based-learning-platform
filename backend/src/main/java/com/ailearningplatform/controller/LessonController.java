package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.CreateLessonRequest;
import com.ailearningplatform.dto.LessonDTO;
import com.ailearningplatform.service.LessonService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lessons")
@CrossOrigin("*")
public class LessonController {

    @Autowired
    private LessonService lessonService;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @PostMapping("/modules/{moduleId}")
    public ResponseEntity<ApiResponse<LessonDTO>> createLesson(
            @PathVariable Long moduleId,
            @RequestBody CreateLessonRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        LessonDTO lessonDTO = lessonService.createLesson(moduleId, request, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Lesson created successfully", lessonDTO));
    }

    @PutMapping("/{lessonId}")
    public ResponseEntity<ApiResponse<LessonDTO>> updateLesson(
            @PathVariable Long lessonId,
            @RequestBody CreateLessonRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        LessonDTO lessonDTO = lessonService.updateLesson(lessonId, request, userId);
        return ResponseEntity.ok(ApiResponse.success("Lesson updated successfully", lessonDTO));
    }

    @DeleteMapping("/{lessonId}")
    public ResponseEntity<ApiResponse<String>> deleteLesson(
            @PathVariable Long lessonId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        lessonService.deleteLesson(lessonId, userId);
        return ResponseEntity.ok(ApiResponse.success("Lesson deleted successfully", "Deleted"));
    }

    @GetMapping("/{lessonId}")
    public ResponseEntity<ApiResponse<LessonDTO>> getLessonById(@PathVariable Long lessonId) {
        LessonDTO lessonDTO = lessonService.getLessonById(lessonId);
        return ResponseEntity.ok(ApiResponse.success("Lesson retrieved successfully", lessonDTO));
    }

    @GetMapping("/modules/{moduleId}")
    public ResponseEntity<ApiResponse<List<LessonDTO>>> getLessonsByModule(@PathVariable Long moduleId) {
        List<LessonDTO> lessons = lessonService.getLessonsByModule(moduleId);
        return ResponseEntity.ok(ApiResponse.success("Lessons retrieved successfully", lessons));
    }
}
