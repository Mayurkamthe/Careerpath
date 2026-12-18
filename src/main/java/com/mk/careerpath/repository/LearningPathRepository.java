package com.mk.careerpath.repository;

import com.mk.careerpath.entity.Career;
import com.mk.careerpath.entity.LearningPath;
import com.mk.careerpath.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearningPathRepository extends JpaRepository<LearningPath, Long> {
    List<LearningPath> findByStudent(Student student);
    Optional<LearningPath> findByStudentAndTargetCareer(Student student, Career targetCareer);
}
