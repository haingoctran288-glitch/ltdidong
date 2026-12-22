package com.unistudent.api.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "lost_found_posts")
public class LostFoundPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_user_id", nullable = false)
    private User authorUser;

    @Column(name = "post_type", nullable = false, columnDefinition = "enum('lost','found')")
    private String postType = "lost";

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 80)
    private String area;

    @Column(name = "item_category", length = 80)
    private String itemCategory;

    @Column(name = "event_time_text", length = 80)
    private String eventTimeText;

    @Column(nullable = false, columnDefinition = "text")
    private String description;

    @Column(name = "contact_phone", length = 20)
    private String contactPhone;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "moderation_status", nullable = false, columnDefinition = "enum('pending','approved','returned','hidden')")
    private String moderationStatus = "pending";

    @Column(name = "handover_mode", nullable = false, columnDefinition = "enum('SELF_HOLD','OFFICE_HOLD')")
    private String handoverMode = "SELF_HOLD";

    @Column(name = "dispute_status", nullable = false, columnDefinition = "enum('NONE','OPEN','RESOLVED')")
    private String disputeStatus = "NONE";

    @Column(name = "dispute_reason", columnDefinition = "text")
    private String disputeReason;

    @Column(name = "dispute_reported_by_user_id")
    private Long disputeReportedByUserId;

    @Column(name = "dispute_resolution_note", columnDefinition = "text")
    private String disputeResolutionNote;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "claimed_by_student_id")
    private Student claimedByStudent;

    @Column(name = "returned_at")
    private Instant returnedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getAuthorUser() { return authorUser; }
    public void setAuthorUser(User authorUser) { this.authorUser = authorUser; }

    public String getPostType() { return postType; }
    public void setPostType(String postType) { this.postType = postType; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }

    public String getItemCategory() { return itemCategory; }
    public void setItemCategory(String itemCategory) { this.itemCategory = itemCategory; }

    public String getEventTimeText() { return eventTimeText; }
    public void setEventTimeText(String eventTimeText) { this.eventTimeText = eventTimeText; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getModerationStatus() { return moderationStatus; }
    public void setModerationStatus(String moderationStatus) { this.moderationStatus = moderationStatus; }

    public String getHandoverMode() { return handoverMode; }
    public void setHandoverMode(String handoverMode) { this.handoverMode = handoverMode; }

    public String getDisputeStatus() { return disputeStatus; }
    public void setDisputeStatus(String disputeStatus) { this.disputeStatus = disputeStatus; }

    public String getDisputeReason() { return disputeReason; }
    public void setDisputeReason(String disputeReason) { this.disputeReason = disputeReason; }

    public Long getDisputeReportedByUserId() { return disputeReportedByUserId; }
    public void setDisputeReportedByUserId(Long disputeReportedByUserId) { this.disputeReportedByUserId = disputeReportedByUserId; }

    public String getDisputeResolutionNote() { return disputeResolutionNote; }
    public void setDisputeResolutionNote(String disputeResolutionNote) { this.disputeResolutionNote = disputeResolutionNote; }

    public Student getClaimedByStudent() { return claimedByStudent; }
    public void setClaimedByStudent(Student claimedByStudent) { this.claimedByStudent = claimedByStudent; }

    public Instant getReturnedAt() { return returnedAt; }
    public void setReturnedAt(Instant returnedAt) { this.returnedAt = returnedAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
