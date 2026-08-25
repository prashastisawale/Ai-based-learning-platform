package com.ailearningplatform.controller;

import com.ailearningplatform.dto.ApiResponse;
import com.ailearningplatform.dto.CreateModuleRequest;
import com.ailearningplatform.dto.ModuleDTO;
import com.ailearningplatform.service.ModuleService;
import com.ailearningplatform.util.JwtTokenUtil;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/modules")
@CrossOrigin("*")
public class ModuleController {

    @Autowired
    private ModuleService moduleService;

    @Autowired
    private JwtTokenUtil jwtTokenUtil;

    @PostMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<ModuleDTO>> createModule(
            @PathVariable Long courseId,
            @RequestBody CreateModuleRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        ModuleDTO moduleDTO = moduleService.createModule(courseId, request, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Module created successfully", moduleDTO));
    }

    @PutMapping("/{moduleId}")
    public ResponseEntity<ApiResponse<ModuleDTO>> updateModule(
            @PathVariable Long moduleId,
            @RequestBody CreateModuleRequest request,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        ModuleDTO moduleDTO = moduleService.updateModule(moduleId, request, userId);
        return ResponseEntity.ok(ApiResponse.success("Module updated successfully", moduleDTO));
    }

    @DeleteMapping("/{moduleId}")
    public ResponseEntity<ApiResponse<String>> deleteModule(
            @PathVariable Long moduleId,
            HttpServletRequest httpRequest) {
        Long userId = jwtTokenUtil.extractUserIdFromRequest(httpRequest);
        moduleService.deleteModule(moduleId, userId);
        return ResponseEntity.ok(ApiResponse.success("Module deleted successfully", "Deleted"));
    }

    @GetMapping("/{moduleId}")
    public ResponseEntity<ApiResponse<ModuleDTO>> getModuleById(@PathVariable Long moduleId) {
        ModuleDTO moduleDTO = moduleService.getModuleById(moduleId);
        return ResponseEntity.ok(ApiResponse.success("Module retrieved successfully", moduleDTO));
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<ApiResponse<List<ModuleDTO>>> getModulesByCourse(@PathVariable Long courseId) {
        List<ModuleDTO> modules = moduleService.getModulesByCourse(courseId);
        return ResponseEntity.ok(ApiResponse.success("Modules retrieved successfully", modules));
    }
}
