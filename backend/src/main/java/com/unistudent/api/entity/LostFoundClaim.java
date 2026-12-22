package com.unistudent.api.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lost_found_claims")
public class LostFoundClaim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id", nullable = false)
    private LostFoundPost post;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "claimant_student_id", nullable = false)
    private Student claimantStudent;

    @Column(name = "verification_note", nullable = false, columnDefinition = "text")
    private String verificationNote;

    @Column(name = "contact_phone", nullable = false, length = 20)
    private String contactPhone;

    @Column(nullable = false, columnDefinition = "enum('PENDING','APPROVED','REJECTED')")
    private String status = "PENDING";

    @Column(name = "verify_code", length = 10)
    private String verifyCode;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LostFoundPost getPost() { return post; }
    public void setPost(LostFoundPost post) { this.post = post; }

    public Student getClaimantStudent() { return claimantStudent; }
    public void setClaimantStudent(Student claimantStudent) { this.claimantStudent = claimantStudent; }

    public String getVerificationNote() { return verificationNote; }
    public void setVerificationNote(String verificationNote) { this.verificationNote = verificationNote; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getVerifyCode() { return verifyCode; }
    public void setVerifyCode(String verifyCode) { this.verifyCode = verifyCode; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
}
