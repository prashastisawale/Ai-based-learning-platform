package com.ailearningplatform.repository;

import com.ailearningplatform.entity.QuizAnswer;
import com.ailearningplatform.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizAnswerRepository extends JpaRepository<QuizAnswer, Long> {
    List<QuizAnswer> findByAttemptId(Long attemptId);
    List<QuizAnswer> findByAttempt(QuizAttempt attempt);
}
