package com.unistudent.api.repository;

import com.unistudent.api.entity.LostFoundPost;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LostFoundPostRepository extends JpaRepository<LostFoundPost, Long> {
    @EntityGraph(attributePaths = {"authorUser", "claimedByStudent", "claimedByStudent.user"})
    List<LostFoundPost> findAllByOrderByCreatedAtDescIdDesc();

    @EntityGraph(attributePaths = {"authorUser", "claimedByStudent", "claimedByStudent.user"})
    Optional<LostFoundPost> findWithAuthorById(Long id);

    long countByModerationStatus(String moderationStatus);
}
