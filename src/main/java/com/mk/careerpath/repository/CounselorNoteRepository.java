package com.mk.careerpath.repository;
import com.mk.careerpath.entity.CounselorNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CounselorNoteRepository extends JpaRepository<CounselorNote, Long> {
    List<CounselorNote> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<CounselorNote> findByCounselorId(Long counselorId);
}
