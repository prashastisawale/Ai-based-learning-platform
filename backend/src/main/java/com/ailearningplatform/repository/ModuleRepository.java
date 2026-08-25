package com.ailearningplatform.repository;

import com.ailearningplatform.entity.Module;
import com.ailearningplatform.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ModuleRepository extends JpaRepository<Module, Long> {
    List<Module> findByCourseIdOrderByOrderNumberAsc(Long courseId);
    List<Module> findByCourse(Course course);
}
