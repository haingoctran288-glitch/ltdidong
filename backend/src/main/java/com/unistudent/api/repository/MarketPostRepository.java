package com.unistudent.api.repository;

import com.unistudent.api.entity.MarketPost;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MarketPostRepository extends JpaRepository<MarketPost, Long> {
    @EntityGraph(attributePaths = {"authorUser"})
    List<MarketPost> findAllByOrderByCreatedAtDescIdDesc();

    @EntityGraph(attributePaths = {"authorUser"})
    Optional<MarketPost> findWithAuthorById(Long id);

    long countByModerationStatus(String moderationStatus);
}
