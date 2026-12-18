package com.mk.careerpath.repository;
import com.mk.careerpath.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByActive(boolean active);
    List<Course> findByCategory(String category);
}
