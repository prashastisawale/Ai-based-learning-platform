package com.ailearningplatform.repository;

import com.ailearningplatform.entity.Course;
import com.ailearningplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByPublishedTrue();
    List<Course> findByInstructor(User instructor);
    List<Course> findByCategoryIdAndPublishedTrue(Long categoryId);
    
    @Query("SELECT c FROM Course c WHERE c.published = true AND (LOWER(c.title) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.description) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Course> searchCourses(@Param("query") String query);

    long countByPublishedTrue();
}
