package com.ailearningplatform.repository;

import com.ailearningplatform.entity.LearningPath;
import com.ailearningplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LearningPathRepository extends JpaRepository<LearningPath, Long> {
    List<LearningPath> findByStudent(User student);
}
