package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.CourseDTO;
import com.ailearningplatform.dto.CreateCourseRequest;
import com.ailearningplatform.service.CourseService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;
    private final JwtTokenUtil jwtTokenUtil;

    public CourseController(CourseService courseService, JwtTokenUtil jwtTokenUtil) {
        this.courseService = courseService;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CourseDTO>> createCourse(
            @Valid @RequestBody CreateCourseRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        CourseDTO course = courseService.createCourse(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Course created successfully", course));
    }

    @PutMapping("/{courseId}")
    public ResponseEntity<ApiResponse<CourseDTO>> updateCourse(
            @PathVariable Long courseId,
            @Valid @RequestBody CreateCourseRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        CourseDTO course = courseService.updateCourse(courseId, request, userId);
        return ResponseEntity.ok(ApiResponse.success("Course updated successfully", course));
    }

    @DeleteMapping("/{courseId}")
    public ResponseEntity<ApiResponse<String>> deleteCourse(
            @PathVariable Long courseId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        courseService.deleteCourse(courseId, userId);
        return ResponseEntity.ok(ApiResponse.success("Course deleted successfully", null));
    }

    @PostMapping("/{courseId}/publish")
    public ResponseEntity<ApiResponse<CourseDTO>> publishCourse(
            @PathVariable Long courseId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        CourseDTO course = courseService.publishCourse(courseId, userId);
        return ResponseEntity.ok(ApiResponse.success("Course published successfully", course));
    }

    @PostMapping("/{courseId}/unpublish")
    public ResponseEntity<ApiResponse<CourseDTO>> unpublishCourse(
            @PathVariable Long courseId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        CourseDTO course = courseService.unpublishCourse(courseId, userId);
        return ResponseEntity.ok(ApiResponse.success("Course unpublished successfully", course));
    }

    @GetMapping("/{courseId}")
    public ResponseEntity<ApiResponse<CourseDTO>> getCourseById(@PathVariable Long courseId) {
        CourseDTO course = courseService.getCourseById(courseId);
        return ResponseEntity.ok(ApiResponse.success("Course retrieved successfully", course));
    }

    @GetMapping("/published")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> getPublishedCourses() {
        List<CourseDTO> courses = courseService.getAllPublishedCourses();
        return ResponseEntity.ok(ApiResponse.success("Published courses retrieved successfully", courses));
    }

    @GetMapping("/instructor/{instructorId}")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> getCoursesByInstructor(@PathVariable Long instructorId) {
        List<CourseDTO> courses = courseService.getCoursesByInstructor(instructorId);
        return ResponseEntity.ok(ApiResponse.success("Instructor courses retrieved successfully", courses));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> getCoursesByCategory(@PathVariable Long categoryId) {
        List<CourseDTO> courses = courseService.getCoursesByCategory(categoryId);
        return ResponseEntity.ok(ApiResponse.success("Courses by category retrieved successfully", courses));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<CourseDTO>>> searchCourses(@RequestParam String query) {
        List<CourseDTO> courses = courseService.searchCourses(query);
        return ResponseEntity.ok(ApiResponse.success("Search results retrieved successfully", courses));
    }
}
