package com.ailearningplatform.repository;

import com.ailearningplatform.entity.AIRecommendation;
import com.ailearningplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AIRecommendationRepository extends JpaRepository<AIRecommendation, Long> {
    List<AIRecommendation> findByStudentOrderByRecommendationScoreDesc(User student);
}
