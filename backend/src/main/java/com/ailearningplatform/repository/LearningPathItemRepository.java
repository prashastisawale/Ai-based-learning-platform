package com.ailearningplatform.repository;

import com.ailearningplatform.entity.LearningPathItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LearningPathItemRepository extends JpaRepository<LearningPathItem, Long> {
    List<LearningPathItem> findByLearningPathIdOrderByOrderNumberAsc(Long learningPathId);
}
