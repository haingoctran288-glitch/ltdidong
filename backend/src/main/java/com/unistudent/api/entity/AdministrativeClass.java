package com.unistudent.api.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "administrative_classes")
public class AdministrativeClass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "academic_year", length = 30)
    private String academicYear;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "advisor_lecturer_id")
    private Lecturer advisorLecturer;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }

    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }

    public Lecturer getAdvisorLecturer() { return advisorLecturer; }
    public void setAdvisorLecturer(Lecturer advisorLecturer) { this.advisorLecturer = advisorLecturer; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
