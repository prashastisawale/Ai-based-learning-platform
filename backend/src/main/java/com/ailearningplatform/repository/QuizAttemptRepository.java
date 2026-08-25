package com.ailearningplatform.repository;

import com.ailearningplatform.entity.QuizAttempt;
import com.ailearningplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByStudent(User student);
    List<QuizAttempt> findByQuizIdAndStudent(Long quizId, User student);
    List<QuizAttempt> findByStudentIdAndQuizId(Long studentId, Long quizId);
}
