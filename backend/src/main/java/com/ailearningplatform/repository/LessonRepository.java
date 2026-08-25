package com.ailearningplatform.repository;

import com.ailearningplatform.entity.Lesson;
import com.ailearningplatform.entity.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LessonRepository extends JpaRepository<Lesson, Long> {
    List<Lesson> findByModuleIdOrderByOrderNumberAsc(Long moduleId);
    List<Lesson> findByModule(Module module);

    @Query("SELECT l FROM Lesson l WHERE l.module.course.id = :courseId ORDER BY l.module.orderNumber ASC, l.orderNumber ASC")
    List<Lesson> findAllLessonsByCourseId(@Param("courseId") Long courseId);

    @Query("SELECT COUNT(l) FROM Lesson l WHERE l.module.course.id = :courseId")
    long countLessonsByCourseId(@Param("courseId") Long courseId);
}
