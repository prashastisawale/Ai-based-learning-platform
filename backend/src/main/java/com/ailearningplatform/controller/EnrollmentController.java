package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.EnrollmentDTO;
import com.ailearningplatform.service.EnrollmentService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;
    private final JwtTokenUtil jwtTokenUtil;

    public EnrollmentController(EnrollmentService enrollmentService, JwtTokenUtil jwtTokenUtil) {
        this.enrollmentService = enrollmentService;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    @PostMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<EnrollmentDTO>> enrollInCourse(
            @PathVariable Long courseId,
            HttpServletRequest httpRequest) {
        Long studentId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        EnrollmentDTO enrollment = enrollmentService.enrollInCourse(courseId, studentId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Enrolled in course successfully", enrollment));
    }

    @DeleteMapping("/{enrollmentId}")
    public ResponseEntity<ApiResponse<String>> unenrollFromCourse(
            @PathVariable Long enrollmentId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        enrollmentService.unenrollFromCourse(enrollmentId, userId);
        return ResponseEntity.ok(ApiResponse.success("Unenrolled successfully", null));
    }

    @GetMapping("/students/{studentId}")
    public ResponseEntity<ApiResponse<List<EnrollmentDTO>>> getStudentEnrollments(
            @PathVariable Long studentId) {
        List<EnrollmentDTO> enrollments = enrollmentService.getStudentEnrollments(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student enrollments retrieved", enrollments));
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<List<EnrollmentDTO>>> getCourseEnrollments(
            @PathVariable Long courseId) {
        List<EnrollmentDTO> enrollments = enrollmentService.getCourseEnrollments(courseId);
        return ResponseEntity.ok(ApiResponse.success("Course enrollments retrieved", enrollments));
    }

}
