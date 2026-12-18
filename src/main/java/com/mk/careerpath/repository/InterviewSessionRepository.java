package com.mk.careerpath.repository;

import com.mk.careerpath.entity.InterviewSession;
import com.mk.careerpath.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewSessionRepository extends JpaRepository<InterviewSession, Long> {
    List<InterviewSession> findByStudentOrderByStartedAtDesc(Student student);
}
