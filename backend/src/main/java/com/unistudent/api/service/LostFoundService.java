package com.unistudent.api.service;

import com.unistudent.api.entity.LostFoundClaim;
import com.unistudent.api.entity.LostFoundClaimMessage;
import com.unistudent.api.entity.LostFoundPost;
import com.unistudent.api.entity.Student;
import com.unistudent.api.entity.User;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.LostFoundClaimMessageRepository;
import com.unistudent.api.repository.LostFoundClaimRepository;
import com.unistudent.api.repository.LostFoundPostRepository;
import com.unistudent.api.repository.StudentRepository;
import com.unistudent.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class LostFoundService {

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));
    private static final SecureRandom RANDOM = new SecureRandom();

    private final LostFoundPostRepository lostFoundPostRepository;
    private final LostFoundClaimRepository claimRepository;
    private final LostFoundClaimMessageRepository claimMessageRepository;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;

    public LostFoundService(
            LostFoundPostRepository lostFoundPostRepository,
            LostFoundClaimRepository claimRepository,
            LostFoundClaimMessageRepository claimMessageRepository,
            UserRepository userRepository,
            StudentRepository studentRepository
    ) {
        this.lostFoundPostRepository = lostFoundPostRepository;
        this.claimRepository = claimRepository;
        this.claimMessageRepository = claimMessageRepository;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllForAdmin() {
        return lostFoundPostRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(p -> toDto(p, null, null))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getForStudent(
            String emailOrCode, String status, String postType, String area, String q, boolean mineOnly
    ) {
        User currentUser = resolveUser(emailOrCode);
        Long currentStudentId = studentRepository.findByUserId(currentUser.getId())
                .map(Student::getId)
                .orElse(null);

        String query = q != null ? q.trim().toLowerCase() : "";
        String normalizedType = (postType != null && !postType.isBlank()) ? postType.trim().toLowerCase() : "all";
        String normalizedStatus = (status != null && !status.isBlank()) ? status.trim().toUpperCase() : "";
        if (normalizedStatus.isEmpty()) {
            normalizedStatus = mineOnly ? "ALL" : "APPROVED";
        }
        final String targetStatus = normalizedStatus;

        return lostFoundPostRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .filter(p -> {
                    boolean isMine = p.getAuthorUser() != null && p.getAuthorUser().getId().equals(currentUser.getId());
                    if (mineOnly && !isMine) return false;
                    if (!isMine && ("pending".equalsIgnoreCase(p.getModerationStatus()) || "hidden".equalsIgnoreCase(p.getModerationStatus()))) {
                        return false;
                    }
                    if (!"all".equals(normalizedType) && !p.getPostType().equalsIgnoreCase(normalizedType)) {
                        return false;
                    }
                    if (!"ALL".equals(targetStatus)) {
                        if (!p.getModerationStatus().equalsIgnoreCase(targetStatus)) return false;
                    }
                    if (area != null && !area.isBlank() && !"all".equalsIgnoreCase(area)) {
                        if (!p.getArea().equalsIgnoreCase(area.trim())) return false;
                    }
                    if (!query.isEmpty()) {
                        String haystack = (p.getTitle() + " " + p.getArea() + " " + p.getDescription()).toLowerCase();
                        return haystack.contains(query);
                    }
                    return true;
                })
                .map(p -> toDto(p, currentUser.getId(), currentStudentId))
                .toList();
    }

    @Transactional
    public Map<String, Object> createForStudent(String emailOrCode, Map<String, Object> req) {
        User currentUser = resolveUser(emailOrCode);
        Long currentStudentId = studentRepository.findByUserId(currentUser.getId())
                .map(Student::getId)
                .orElse(null);

        String title = str(req.get("title"));
        String area = str(req.get("area"));
        String description = str(req.get("description"));
        if (title.isEmpty() || area.isEmpty() || description.isEmpty()) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_POST",
                    "Vui lòng nhập đầy đủ Tiêu đề, Khu vực và Mô tả."
            );
        }

        String rawType = str(req.get("postType")).toLowerCase();
        String postType = "found".equals(rawType) ? "found" : "lost";
        String rawHandover = str(req.get("handoverMode")).toUpperCase();
        String handoverMode = ("found".equals(postType) && "OFFICE_HOLD".equals(rawHandover)) ? "OFFICE_HOLD" : "SELF_HOLD";
        String contactPhone = str(req.get("contactPhone"));
        if (contactPhone.isEmpty()) {
            contactPhone = currentUser.getPhone() != null ? currentUser.getPhone() : "";
        }

        Instant now = Instant.now();
        LostFoundPost post = new LostFoundPost();
        post.setAuthorUser(currentUser);
        post.setPostType(postType);
        post.setTitle(title);
        post.setArea(area);
        post.setItemCategory(strOrNull(req.get("itemCategory")));
        post.setEventTimeText(strOrNull(req.get("eventTimeText")));
        post.setDescription(description);
        post.setContactPhone(contactPhone.isEmpty() ? null : contactPhone);
        String mediaUrl = strOrNull(req.get("imageUrl"));
        if (mediaUrl == null) mediaUrl = strOrNull(req.get("mediaUrl"));
        post.setImageUrl(mediaUrl);
        post.setHandoverMode(handoverMode);
        post.setDisputeStatus("NONE");
        post.setModerationStatus("pending");
        post.setCreatedAt(now);
        post.setUpdatedAt(now);

        LostFoundPost saved = lostFoundPostRepository.saveAndFlush(post);
        return toDto(saved, currentUser.getId(), currentStudentId);
    }

    @Transactional
    public Map<String, Object> submitClaim(String emailOrCode, Long postId, Map<String, Object> req) {
        User currentUser = resolveUser(emailOrCode);
        Student student = studentRepository.findByUserId(currentUser.getId())
                .orElseThrow(() -> new AuthException(HttpStatus.FORBIDDEN, "NOT_A_STUDENT", "Chỉ sinh viên mới có thể gửi yêu cầu nhận đồ."));

        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(postId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng."));

        if (!"found".equalsIgnoreCase(post.getPostType())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_POST_TYPE", "Chỉ có thể gửi yêu cầu nhận đồ đối với tin Nhặt được đồ.");
        }
        if (!"approved".equalsIgnoreCase(post.getModerationStatus())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "POST_NOT_CLAIMABLE", "Tin này chưa được duyệt hoặc đã trao trả.");
        }
        if (post.getAuthorUser() != null && post.getAuthorUser().getId().equals(currentUser.getId())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "SELF_CLAIM", "Bạn không thể tự gửi yêu cầu nhận trên tin do chính mình đăng.");
        }

        Optional<LostFoundClaim> existing = claimRepository.findTopByPostIdAndClaimantStudentIdOrderByIdDesc(postId, student.getId());
        if (existing.isPresent() && ("PENDING".equalsIgnoreCase(existing.get().getStatus()) || "APPROVED".equalsIgnoreCase(existing.get().getStatus()))) {
            throw new AuthException(HttpStatus.CONFLICT, "CLAIM_EXISTS", "Bạn đã gửi yêu cầu nhận đồ cho tin này rồi.");
        }

        String verificationNote = str(req != null ? req.get("verificationNote") : null);
        String contactPhone = str(req != null ? req.get("contactPhone") : null);
        if (contactPhone.isEmpty() && currentUser.getPhone() != null) {
            contactPhone = currentUser.getPhone();
        }
        if (verificationNote.isEmpty() || contactPhone.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_CLAIM", "Vui lòng nhập mô tả đặc điểm xác minh và số điện thoại liên hệ.");
        }

        LostFoundClaim claim = new LostFoundClaim();
        claim.setPost(post);
        claim.setClaimantStudent(student);
        claim.setVerificationNote(verificationNote);
        claim.setContactPhone(contactPhone);
        claim.setStatus("PENDING");
        claim.setCreatedAt(Instant.now());

        LostFoundClaim saved = claimRepository.saveAndFlush(claim);

        LostFoundClaimMessage firstMsg = new LostFoundClaimMessage();
        firstMsg.setClaim(saved);
        firstMsg.setSenderUser(currentUser);
        firstMsg.setMessage(verificationNote);
        firstMsg.setCreatedAt(Instant.now());
        claimMessageRepository.save(firstMsg);

        return toClaimDto(saved);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMyClaimThreads(String emailOrCode) {
        User currentUser = resolveUser(emailOrCode);
        return claimRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .filter(c -> {
                    Long ownerId = c.getPost() != null && c.getPost().getAuthorUser() != null
                            ? c.getPost().getAuthorUser().getId() : null;
                    Long claimantUserId = c.getClaimantStudent() != null && c.getClaimantStudent().getUser() != null
                            ? c.getClaimantStudent().getUser().getId() : null;
                    return Objects.equals(ownerId, currentUser.getId()) || Objects.equals(claimantUserId, currentUser.getId());
                })
                .map(c -> {
                    Map<String, Object> m = toClaimDto(c);
                    LostFoundPost p = c.getPost();
                    Long ownerId = p != null && p.getAuthorUser() != null ? p.getAuthorUser().getId() : null;
                    boolean isOwner = Objects.equals(ownerId, currentUser.getId());
                    m.put("isOwner", isOwner);
                    if (p != null) {
                        m.put("postTitle", p.getTitle());
                        m.put("postType", p.getPostType());
                        m.put("postModerationStatus", p.getModerationStatus());
                        m.put("postImageUrl", p.getImageUrl());
                        m.put("postArea", p.getArea());
                        if (p.getAuthorUser() != null) {
                            m.put("ownerName", p.getAuthorUser().getFullName());
                            m.put("ownerMssv", p.getAuthorUser().getCode());
                        }
                    }
                    List<LostFoundClaimMessage> msgs = claimMessageRepository.findByClaimIdOrderByCreatedAtAscIdAsc(c.getId());
                    if (!msgs.isEmpty()) {
                        LostFoundClaimMessage last = msgs.get(msgs.size() - 1);
                        m.put("lastMessage", last.getMessage());
                        m.put("lastMessageAt", DATE_FMT.format(last.getCreatedAt()));
                    } else {
                        m.put("lastMessage", c.getVerificationNote());
                        m.put("lastMessageAt", DATE_FMT.format(c.getCreatedAt()));
                    }
                    return m;
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getClaimsForPost(Long postId) {
        return claimRepository.findByPostIdOrderByCreatedAtDescIdDesc(postId)
                .stream()
                .map(this::toClaimDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getClaimsForOwner(String emailOrCode, Long postId) {
        User currentUser = resolveUser(emailOrCode);
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(postId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng."));
        if (post.getAuthorUser() == null || !post.getAuthorUser().getId().equals(currentUser.getId())) {
            throw new AuthException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ người đăng tin mới có quyền xem danh sách yêu cầu nhận đồ.");
        }
        return getClaimsForPost(postId);
    }

    @Transactional
    public Map<String, Object> approveClaim(Long claimId) {
        return approveClaimInternal(null, claimId, true);
    }

    @Transactional
    public Map<String, Object> approveClaimByOwner(String emailOrCode, Long claimId) {
        return approveClaimInternal(emailOrCode, claimId, false);
    }

    private Map<String, Object> approveClaimInternal(String emailOrCode, Long claimId, boolean isAdmin) {
        LostFoundClaim claim = claimRepository.findWithDetailsById(claimId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLAIM_NOT_FOUND", "Không tìm thấy yêu cầu nhận đồ."));
        if (!isAdmin) {
            User currentUser = resolveUser(emailOrCode);
            if (claim.getPost().getAuthorUser() == null || !claim.getPost().getAuthorUser().getId().equals(currentUser.getId())) {
                throw new AuthException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ người đăng tin mới có quyền chấp nhận yêu cầu nhận đồ.");
            }
        }
        if (!"approved".equalsIgnoreCase(claim.getPost().getModerationStatus())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "POST_ALREADY_RESOLVED", "Bài đăng này đã được xử lý trao trả hoặc đang tạm ẩn.");
        }
        String code = String.format("%06d", RANDOM.nextInt(1000000));
        claim.setStatus("APPROVED");
        claim.setVerifyCode(code);
        claim.setResolvedAt(Instant.now());
        LostFoundClaim saved = claimRepository.saveAndFlush(claim);

        User sender = isAdmin ? claim.getPost().getAuthorUser() : resolveUser(emailOrCode);
        if (sender != null) {
            LostFoundClaimMessage msg = new LostFoundClaimMessage();
            msg.setClaim(saved);
            msg.setSenderUser(sender);
            msg.setMessage("Đã chấp nhận yêu cầu nhận đồ. Vui lòng giữ mã xác nhận 6 số (" + code + ") để đối chiếu khi nhận lại đồ.");
            msg.setCreatedAt(Instant.now());
            claimMessageRepository.save(msg);
        }
        return toClaimDto(saved);
    }

    @Transactional
    public Map<String, Object> rejectClaim(Long claimId) {
        return rejectClaimInternal(null, claimId, true);
    }

    @Transactional
    public Map<String, Object> rejectClaimByOwner(String emailOrCode, Long claimId) {
        return rejectClaimInternal(emailOrCode, claimId, false);
    }

    private Map<String, Object> rejectClaimInternal(String emailOrCode, Long claimId, boolean isAdmin) {
        LostFoundClaim claim = claimRepository.findWithDetailsById(claimId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLAIM_NOT_FOUND", "Không tìm thấy yêu cầu nhận đồ."));
        if (!isAdmin) {
            User currentUser = resolveUser(emailOrCode);
            if (claim.getPost().getAuthorUser() == null || !claim.getPost().getAuthorUser().getId().equals(currentUser.getId())) {
                throw new AuthException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ người đăng tin mới có quyền từ chối yêu cầu nhận đồ.");
            }
        }
        claim.setStatus("REJECTED");
        claim.setResolvedAt(Instant.now());
        return toClaimDto(claimRepository.saveAndFlush(claim));
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getClaimMessages(String emailOrCode, Long claimId, boolean isAdmin) {
        LostFoundClaim claim = claimRepository.findWithDetailsById(claimId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLAIM_NOT_FOUND", "Không tìm thấy yêu cầu nhận đồ."));
        User currentUser = isAdmin ? null : resolveUser(emailOrCode);
        if (!isAdmin) {
            verifyParticipant(claim, currentUser.getId());
        }
        Long ownerId = claim.getPost().getAuthorUser() != null ? claim.getPost().getAuthorUser().getId() : null;
        return claimMessageRepository.findByClaimIdOrderByCreatedAtAscIdAsc(claimId)
                .stream()
                .map(msg -> toMessageDto(msg, currentUser != null ? currentUser.getId() : null, ownerId))
                .toList();
    }

    @Transactional
    public Map<String, Object> sendClaimMessage(String emailOrCode, Long claimId, String rawMessage) {
        User currentUser = resolveUser(emailOrCode);
        LostFoundClaim claim = claimRepository.findWithDetailsById(claimId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLAIM_NOT_FOUND", "Không tìm thấy yêu cầu nhận đồ."));
        verifyParticipant(claim, currentUser.getId());

        String text = rawMessage != null ? rawMessage.trim() : "";
        if (text.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "EMPTY_MESSAGE", "Vui lòng nhập nội dung tin nhắn.");
        }

        LostFoundClaimMessage msg = new LostFoundClaimMessage();
        msg.setClaim(claim);
        msg.setSenderUser(currentUser);
        msg.setMessage(text);
        msg.setCreatedAt(Instant.now());
        LostFoundClaimMessage saved = claimMessageRepository.saveAndFlush(msg);

        Long ownerId = claim.getPost().getAuthorUser() != null ? claim.getPost().getAuthorUser().getId() : null;
        return toMessageDto(saved, currentUser.getId(), ownerId);
    }

    @Transactional
    public Map<String, Object> markReturnedByOwner(String emailOrCode, Long postId, Map<String, Object> req) {
        User currentUser = resolveUser(emailOrCode);
        Long currentStudentId = studentRepository.findByUserId(currentUser.getId()).map(Student::getId).orElse(null);
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(postId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng."));

        if (post.getAuthorUser() == null || !post.getAuthorUser().getId().equals(currentUser.getId())) {
            throw new AuthException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ người đăng tin mới có quyền xác nhận đã trao trả.");
        }
        if ("returned".equalsIgnoreCase(post.getModerationStatus())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "ALREADY_RETURNED", "Tin này đã được xác nhận trao trả trước đó.");
        }

        if ("found".equalsIgnoreCase(post.getPostType())) {
            List<LostFoundClaim> claims = claimRepository.findByPostIdOrderByCreatedAtDescIdDesc(postId);
            LostFoundClaim approvedClaim = claims.stream()
                    .filter(c -> "APPROVED".equalsIgnoreCase(c.getStatus()))
                    .findFirst()
                    .orElse(null);

            if (approvedClaim != null) {
                String inputCode = str(req != null ? req.get("verifyCode") : null);
                if (inputCode.isEmpty() || !inputCode.equals(approvedClaim.getVerifyCode())) {
                    throw new AuthException(
                            HttpStatus.BAD_REQUEST,
                            "INVALID_VERIFY_CODE",
                            "Mã xác nhận 6 số chưa khớp. Vui lòng hỏi người nhận đọc đúng mã 6 số hiển thị trên ứng dụng của họ."
                    );
                }
                post.setClaimedByStudent(approvedClaim.getClaimantStudent());
            } else if (!claims.isEmpty()) {
                throw new AuthException(
                        HttpStatus.BAD_REQUEST,
                        "CLAIM_APPROVAL_REQUIRED",
                        "Vui lòng chấp nhận một yêu cầu nhận đồ và đối chiếu mã 6 số trước khi xác nhận đã trao trả."
                );
            }
        }

        post.setModerationStatus("returned");
        post.setReturnedAt(Instant.now());
        post.setUpdatedAt(Instant.now());
        return toDto(lostFoundPostRepository.saveAndFlush(post), currentUser.getId(), currentStudentId);
    }

    @Transactional
    public Map<String, Object> reportDispute(String emailOrCode, Long postId, Map<String, Object> req) {
        User currentUser = resolveUser(emailOrCode);
        Long currentStudentId = studentRepository.findByUserId(currentUser.getId()).map(Student::getId).orElse(null);
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(postId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng."));
        String reason = str(req != null ? req.get("reason") : null);
        if (reason.isEmpty() || reason.length() < 6) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_DISPUTE", "Vui lòng nhập lý do tranh chấp / khiếu nại rõ ràng.");
        }
        post.setDisputeStatus("OPEN");
        post.setDisputeReason(reason);
        post.setDisputeReportedByUserId(currentUser.getId());
        post.setUpdatedAt(Instant.now());
        return toDto(lostFoundPostRepository.saveAndFlush(post), currentUser.getId(), currentStudentId);
    }

    private void verifyParticipant(LostFoundClaim claim, Long userId) {
        Long ownerId = claim.getPost().getAuthorUser() != null ? claim.getPost().getAuthorUser().getId() : null;
        Long claimantUserId = claim.getClaimantStudent() != null && claim.getClaimantStudent().getUser() != null
                ? claim.getClaimantStudent().getUser().getId() : null;
        if (!Objects.equals(ownerId, userId) && !Objects.equals(claimantUserId, userId)) {
            throw new AuthException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Bạn không thuộc cuộc trao đổi xác minh này.");
        }
    }

    @Transactional
    public Map<String, Object> approve(Long id) {
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        post.setModerationStatus("approved");
        post.setUpdatedAt(Instant.now());
        return toDto(lostFoundPostRepository.saveAndFlush(post), null, null);
    }

    @Transactional
    public Map<String, Object> hidePost(Long id) {
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        post.setModerationStatus("hidden");
        post.setUpdatedAt(Instant.now());
        return toDto(lostFoundPostRepository.saveAndFlush(post), null, null);
    }

    @Transactional
    public Map<String, Object> unhidePost(Long id) {
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        post.setModerationStatus("approved");
        post.setUpdatedAt(Instant.now());
        return toDto(lostFoundPostRepository.saveAndFlush(post), null, null);
    }

    @Transactional
    public Map<String, Object> resolveDispute(Long id, Map<String, Object> req) {
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        String resolutionNote = str(req != null ? req.get("resolutionNote") : null);
        if (resolutionNote.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_RESOLUTION", "Vui lòng nhập kết luận xử lý tranh chấp / khiếu nại.");
        }
        String action = str(req != null ? req.get("action") : null).toUpperCase();
        post.setDisputeStatus("RESOLVED");
        post.setDisputeResolutionNote(resolutionNote);
        if ("HIDE_POST".equals(action)) {
            post.setModerationStatus("hidden");
        } else if ("MARK_RETURNED".equals(action)) {
            post.setModerationStatus("returned");
            post.setReturnedAt(Instant.now());
        }
        post.setUpdatedAt(Instant.now());
        return toDto(lostFoundPostRepository.saveAndFlush(post), null, null);
    }

    @Transactional
    public Map<String, Object> markReturned(Long id, Map<String, Object> req) {
        LostFoundPost post = lostFoundPostRepository.findWithAuthorById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));

        boolean isOfficeHold = "OFFICE_HOLD".equalsIgnoreCase(post.getHandoverMode());
        boolean hasDisputeContext = "OPEN".equalsIgnoreCase(post.getDisputeStatus()) || "RESOLVED".equalsIgnoreCase(post.getDisputeStatus());
        if (!isOfficeHold && !hasDisputeContext) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "OWNER_HANDOVER_ONLY",
                    "Tin do sinh viên tự giữ — người đăng tin sẽ tự xác nhận đã trao trả trên ứng dụng. Admin chỉ chốt khi đồ đã gửi về Văn phòng/CTSV hoặc đang xử lý khiếu nại."
            );
        }

        if ("found".equalsIgnoreCase(post.getPostType())) {
            List<LostFoundClaim> claims = claimRepository.findByPostIdOrderByCreatedAtDescIdDesc(id);
            LostFoundClaim approvedClaim = claims.stream()
                    .filter(c -> "APPROVED".equalsIgnoreCase(c.getStatus()))
                    .findFirst()
                    .orElse(null);

            if (approvedClaim != null) {
                String inputCode = str(req != null ? req.get("verifyCode") : null);
                if (inputCode.isEmpty() || !inputCode.equals(approvedClaim.getVerifyCode())) {
                    throw new AuthException(
                            HttpStatus.BAD_REQUEST,
                            "INVALID_VERIFY_CODE",
                            "Mã xác nhận 6 số không chính xác. Vui lòng đối chiếu mã trên điện thoại sinh viên."
                    );
                }
                post.setClaimedByStudent(approvedClaim.getClaimantStudent());
            } else if (isOfficeHold && !hasDisputeContext) {
                throw new AuthException(
                        HttpStatus.BAD_REQUEST,
                        "CLAIM_APPROVAL_REQUIRED",
                        "Cần duyệt yêu cầu nhận đồ và cấp mã xác nhận 6 số trước khi chốt trao trả tại Văn phòng/CTSV."
                );
            }
        }

        post.setModerationStatus("returned");
        post.setReturnedAt(Instant.now());
        post.setUpdatedAt(Instant.now());
        return toDto(lostFoundPostRepository.saveAndFlush(post), null, null);
    }

    @Transactional
    public void delete(Long id) {
        LostFoundPost post = lostFoundPostRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        lostFoundPostRepository.delete(post);
    }

    private User resolveUser(String emailOrCode) {
        return userRepository.findByEmailIgnoreCaseOrCodeIgnoreCase(emailOrCode, emailOrCode)
                .orElseThrow(() -> new AuthException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Không tìm thấy tài khoản"));
    }

    private Map<String, Object> toClaimDto(LostFoundClaim c) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("postId", c.getPost() != null ? c.getPost().getId() : null);
        m.put("verificationNote", c.getVerificationNote());
        m.put("contactPhone", c.getContactPhone());
        m.put("status", c.getStatus());
        m.put("verifyCode", c.getVerifyCode());
        m.put("messageCount", claimMessageRepository.countByClaimId(c.getId()));
        m.put("createdAtFormatted", c.getCreatedAt() != null ? DATE_FMT.format(c.getCreatedAt()) : "");
        m.put("resolvedAtFormatted", c.getResolvedAt() != null ? DATE_FMT.format(c.getResolvedAt()) : "");
        if (c.getClaimantStudent() != null) {
            m.put("claimantStudentId", c.getClaimantStudent().getId());
            if (c.getClaimantStudent().getUser() != null) {
                m.put("claimantName", c.getClaimantStudent().getUser().getFullName());
                m.put("claimantMssv", c.getClaimantStudent().getUser().getCode());
            }
            if (c.getClaimantStudent().getAdministrativeClass() != null) {
                m.put("claimantClass", c.getClaimantStudent().getAdministrativeClass().getCode());
            }
        }
        return m;
    }

    private Map<String, Object> toDto(LostFoundPost p, Long currentUserId, Long currentStudentId) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("postType", p.getPostType());
        m.put("title", p.getTitle());
        m.put("area", p.getArea());
        m.put("itemCategory", p.getItemCategory());
        m.put("eventTimeText", p.getEventTimeText() != null ? p.getEventTimeText() : DATE_FMT.format(p.getCreatedAt()));
        m.put("description", p.getDescription());
        String phone = p.getContactPhone();
        if ((phone == null || phone.isBlank()) && p.getAuthorUser() != null) {
            phone = p.getAuthorUser().getPhone();
        }
        m.put("contactPhone", phone != null ? phone : "");
        String resolvedImg = p.getImageUrl() != null && !p.getImageUrl().isBlank()
                ? p.getImageUrl()
                : "https://images.unsplash.com/photo-1586769852044-692d6e3703f0?w=600&auto=format&fit=crop&q=60";
        m.put("imageUrl", resolvedImg);
        m.put("mediaType", inferMediaType(resolvedImg));
        m.put("moderationStatus", p.getModerationStatus());
        m.put("handoverMode", p.getHandoverMode() != null ? p.getHandoverMode() : "SELF_HOLD");
        m.put("disputeStatus", p.getDisputeStatus() != null ? p.getDisputeStatus() : "NONE");
        m.put("disputeReason", p.getDisputeReason() != null ? p.getDisputeReason() : "");
        m.put("disputeResolutionNote", p.getDisputeResolutionNote() != null ? p.getDisputeResolutionNote() : "");
        m.put("createdAt", p.getCreatedAt() != null ? p.getCreatedAt().toString() : null);
        m.put("createdAtFormatted", p.getCreatedAt() != null ? DATE_FMT.format(p.getCreatedAt()) : "");
        m.put("pendingClaimCount", claimRepository.countByPostIdAndStatus(p.getId(), "PENDING"));
        m.put("approvedClaimCount", claimRepository.countByPostIdAndStatus(p.getId(), "APPROVED"));

        if (p.getClaimedByStudent() != null && p.getClaimedByStudent().getUser() != null) {
            m.put("claimedByName", p.getClaimedByStudent().getUser().getFullName());
            m.put("claimedByMssv", p.getClaimedByStudent().getUser().getCode());
        }
        if (p.getReturnedAt() != null) {
            m.put("returnedAtFormatted", DATE_FMT.format(p.getReturnedAt()));
        }

        if (currentStudentId != null) {
            claimRepository.findTopByPostIdAndClaimantStudentIdOrderByIdDesc(p.getId(), currentStudentId)
                    .ifPresent(c -> m.put("myClaim", toClaimDto(c)));
        }

        if (p.getAuthorUser() != null) {
            m.put("authorUserId", p.getAuthorUser().getId());
            m.put("authorName", p.getAuthorUser().getFullName());
            m.put("authorMssv", p.getAuthorUser().getCode());
            m.put("isMine", currentUserId != null && currentUserId.equals(p.getAuthorUser().getId()));
        } else {
            m.put("isMine", false);
        }
        return m;
    }

    private Map<String, Object> toMessageDto(LostFoundClaimMessage msg, Long currentUserId, Long ownerUserId) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", msg.getId());
        m.put("claimId", msg.getClaim() != null ? msg.getClaim().getId() : null);
        m.put("message", msg.getMessage());
        m.put("createdAtFormatted", msg.getCreatedAt() != null ? DATE_FMT.format(msg.getCreatedAt()) : "");
        if (msg.getSenderUser() != null) {
            m.put("senderUserId", msg.getSenderUser().getId());
            m.put("senderName", msg.getSenderUser().getFullName());
            m.put("senderMssv", msg.getSenderUser().getCode());
            m.put("isMine", currentUserId != null && currentUserId.equals(msg.getSenderUser().getId()));
            m.put("isOwner", ownerUserId != null && ownerUserId.equals(msg.getSenderUser().getId()));
        } else {
            m.put("isMine", false);
            m.put("isOwner", false);
        }
        return m;
    }

    private String inferMediaType(String url) {
        if (url == null) return "IMAGE";
        String lower = url.toLowerCase();
        if (lower.endsWith(".mp4") || lower.endsWith(".mov") || lower.endsWith(".webm")) {
            return "VIDEO";
        }
        return "IMAGE";
    }

    private String str(Object o) {
        return o == null ? "" : String.valueOf(o).trim();
    }

    private String strOrNull(Object o) {
        String s = str(o);
        return s.isEmpty() ? null : s;
    }
}
