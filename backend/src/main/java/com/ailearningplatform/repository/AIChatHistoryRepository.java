package com.ailearningplatform.repository;

import com.ailearningplatform.entity.AIChatHistory;
import com.ailearningplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AIChatHistoryRepository extends JpaRepository<AIChatHistory, Long> {
    List<AIChatHistory> findByStudentOrderByCreatedAtAsc(User student);
    List<AIChatHistory> findByStudentAndCourseIdOrderByCreatedAtAsc(User student, Long courseId);
}
