package com.mk.careerpath.repository;

import com.mk.careerpath.entity.Student;
import com.mk.careerpath.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUser(User user);
    Optional<Student> findByUserId(Long userId);
    List<Student> findByCounselorId(Long counselorId);
    List<Student> findByParentId(Long parentId);
}
