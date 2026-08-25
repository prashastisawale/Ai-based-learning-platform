package com.ailearningplatform.util;

import com.ailearningplatform.security.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

@Component
public class JwtTokenUtil {

    private final JwtService jwtService;

    public JwtTokenUtil(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    public Long extractUserIdFromRequest(HttpServletRequest request) {
        String token = extractToken(request);
        if (token != null) {
            return jwtService.extractUserId(token);
        }
        return null;
    }

    public String extractRoleFromRequest(HttpServletRequest request) {
        String token = extractToken(request);
        if (token != null) {
            return jwtService.extractRole(token);
        }
        return null;
    }

    public String extractUserEmailFromRequest(HttpServletRequest request) {
        String token = extractToken(request);
        if (token != null) {
            return jwtService.extractUsername(token);
        }
        return null;
    }

    private String extractToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        return null;
    }
}
