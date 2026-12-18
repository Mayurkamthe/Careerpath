package com.mk.careerpath.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "learning_paths")
public class LearningPath {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne
    @JoinColumn(name = "career_id", nullable = false)
    private Career targetCareer;

    @Column(length = 1000)
    private String strongSkills;

    @Column(length = 1000)
    private String weakSkills;

    @Column(length = 1000)
    private String missingSkills;

    @Column(length = 5000)
    private String learningSequenceJson; // Stores JSON list of steps (courses, certifications, etc.)

    private Integer initialReadiness = 0;
    private Integer progressPercentage = 0;
    
    private LocalDateTime generatedAt;

    public LearningPath() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public Career getTargetCareer() { return targetCareer; }
    public void setTargetCareer(Career targetCareer) { this.targetCareer = targetCareer; }

    public String getStrongSkills() { return strongSkills; }
    public void setStrongSkills(String strongSkills) { this.strongSkills = strongSkills; }

    public String getWeakSkills() { return weakSkills; }
    public void setWeakSkills(String weakSkills) { this.weakSkills = weakSkills; }

    public String getMissingSkills() { return missingSkills; }
    public void setMissingSkills(String missingSkills) { this.missingSkills = missingSkills; }

    public String getLearningSequenceJson() { return learningSequenceJson; }
    public void setLearningSequenceJson(String learningSequenceJson) { this.learningSequenceJson = learningSequenceJson; }

    public Integer getInitialReadiness() { return initialReadiness; }
    public void setInitialReadiness(Integer initialReadiness) { this.initialReadiness = initialReadiness; }

    public Integer getProgressPercentage() { return progressPercentage; }
    public void setProgressPercentage(Integer progressPercentage) { this.progressPercentage = progressPercentage; }

    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }
}
