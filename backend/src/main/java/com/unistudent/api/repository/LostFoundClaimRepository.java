package com.unistudent.api.repository;

import com.unistudent.api.entity.LostFoundClaim;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LostFoundClaimRepository extends JpaRepository<LostFoundClaim, Long> {
    @EntityGraph(attributePaths = {"claimantStudent", "claimantStudent.user", "claimantStudent.administrativeClass"})
    List<LostFoundClaim> findByPostIdOrderByCreatedAtDescIdDesc(Long postId);

    @EntityGraph(attributePaths = {"post", "claimantStudent", "claimantStudent.user"})
    Optional<LostFoundClaim> findWithDetailsById(Long id);

    Optional<LostFoundClaim> findTopByPostIdAndClaimantStudentIdOrderByIdDesc(Long postId, Long studentId);

    @EntityGraph(attributePaths = {"post", "post.authorUser", "claimantStudent", "claimantStudent.user", "claimantStudent.administrativeClass"})
    List<LostFoundClaim> findAllByOrderByCreatedAtDescIdDesc();

    long countByPostIdAndStatus(Long postId, String status);
}
