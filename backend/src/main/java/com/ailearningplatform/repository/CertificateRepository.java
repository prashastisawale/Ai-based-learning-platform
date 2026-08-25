package com.ailearningplatform.repository;

import com.ailearningplatform.entity.Certificate;
import com.ailearningplatform.entity.Course;
import com.ailearningplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    List<Certificate> findByStudent(User student);
    Optional<Certificate> findByStudentAndCourse(User student, Course course);
    Optional<Certificate> findByCertificateNumber(String certificateNumber);
    boolean existsByStudentAndCourse(User student, Course course);
}
