package com.unistudent.api.repository;

import com.unistudent.api.entity.LostFoundClaimMessage;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LostFoundClaimMessageRepository extends JpaRepository<LostFoundClaimMessage, Long> {

    @EntityGraph(attributePaths = {"senderUser"})
    List<LostFoundClaimMessage> findByClaimIdOrderByCreatedAtAscIdAsc(Long claimId);

    long countByClaimId(Long claimId);
}
