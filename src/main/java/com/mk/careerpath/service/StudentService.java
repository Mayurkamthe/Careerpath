package com.mk.careerpath.service;

import com.mk.careerpath.entity.Student;
import com.mk.careerpath.entity.User;
import com.mk.careerpath.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.*;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * StudentService - manages student profiles
 */
@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepo;

    @Value("${app.upload.dir:uploads/photos}")
    private String uploadDir;

    public Optional<Student> findByUser(User user) {
        return studentRepo.findByUser(user);
    }

    public Optional<Student> findByUserId(Long userId) {
        return studentRepo.findByUserId(userId);
    }

    public Optional<Student> findById(Long id) {
        return studentRepo.findById(id);
    }

    public List<Student> findAll() {
        return studentRepo.findAll();
    }

    public List<Student> findByCounselorId(Long counselorId) {
        return studentRepo.findByCounselorId(counselorId);
    }

    public List<Student> findByParentId(Long parentId) {
        return studentRepo.findByParentId(parentId);
    }

    public Student save(Student student) {
        // Recalculate profile completion
        student.setProfileCompletion(calculateCompletion(student));
        return studentRepo.save(student);
    }

    /** Upload profile photo and return filename */
    public String uploadPhoto(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(uploadDir).toAbsolutePath();
        Files.createDirectories(uploadPath);

        String ext = getExtension(file.getOriginalFilename());
        String filename = UUID.randomUUID() + "." + ext;
        Files.copy(file.getInputStream(), uploadPath.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        return filename;
    }

    /** Calculate profile completion percentage */
    private int calculateCompletion(Student s) {
        int filled = 0;
        int totalFields = 15; // Defining 15 key fields for profile completion

        if (isValid(s.getDateOfBirth())) filled++;
        if (isValid(s.getGender())) filled++;
        if (isValid(s.getAddress()) || isValid(s.getCity())) filled++;
        if (isValid(s.getProfilePhoto())) filled++;
        if (isValid(s.getCurrentClass())) filled++;
        if (isValid(s.getSchool())) filled++;
        
        // Academic history (count if any of these are filled)
        if (s.getSscPercentage() != null || s.getHscPercentage() != null || s.getCgpa() != null || s.getOverallPercentage() != null) filled++;

        if (isValid(s.getSkills())) filled++;
        if (isValid(s.getSoftSkills())) filled++;
        if (isValid(s.getInterests())) filled++;
        if (isValid(s.getHobbies())) filled++;
        if (isValid(s.getLanguages())) filled++;
        if (isValid(s.getProjects()) || isValid(s.getCertifications())) filled++;
        if (isValid(s.getPreferredLocation())) filled++;
        if (isValid(s.getCareerGoal())) filled++;

        return Math.min(100, (int) Math.round((double) filled / totalFields * 100));
    }

    private boolean isValid(String str) {
        return str != null && !str.isBlank();
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "jpg";
        return filename.substring(filename.lastIndexOf('.') + 1);
    }
}
