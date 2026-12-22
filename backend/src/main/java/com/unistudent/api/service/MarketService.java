package com.unistudent.api.service;

import com.unistudent.api.entity.MarketPost;
import com.unistudent.api.entity.User;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.MarketPostRepository;
import com.unistudent.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.NumberFormat;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class MarketService {

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private final MarketPostRepository marketPostRepository;
    private final UserRepository userRepository;

    public MarketService(MarketPostRepository marketPostRepository, UserRepository userRepository) {
        this.marketPostRepository = marketPostRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllForAdmin() {
        return marketPostRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .map(p -> toDto(p, null))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getForStudent(
            String emailOrCode, String status, String category, String q, boolean mineOnly
    ) {
        User currentUser = resolveUser(emailOrCode);
        String query = q != null ? q.trim().toLowerCase() : "";

        return marketPostRepository.findAllByOrderByCreatedAtDescIdDesc()
                .stream()
                .filter(p -> {
                    boolean isMine = p.getAuthorUser() != null && p.getAuthorUser().getId().equals(currentUser.getId());
                    if (mineOnly && !isMine) return false;
                    if (!isMine && "pending".equalsIgnoreCase(p.getModerationStatus())) return false;
                    if (status != null && !status.isBlank() && !"all".equalsIgnoreCase(status)) {
                        if (!p.getModerationStatus().equalsIgnoreCase(status.trim())) return false;
                    }
                    if (category != null && !category.isBlank() && !"all".equalsIgnoreCase(category)) {
                        if (!p.getCategory().equalsIgnoreCase(category.trim())) return false;
                    }
                    if (!query.isEmpty()) {
                        String author = p.getAuthorUser() != null ? p.getAuthorUser().getFullName() : "";
                        String haystack = (p.getTitle() + " " + p.getCategory() + " " + p.getDescription() + " " + author).toLowerCase();
                        return haystack.contains(query);
                    }
                    return true;
                })
                .map(p -> toDto(p, currentUser.getId()))
                .toList();
    }

    @Transactional
    public Map<String, Object> createForStudent(String emailOrCode, Map<String, Object> req) {
        User currentUser = resolveUser(emailOrCode);
        String title = str(req.get("title"));
        String category = str(req.get("category"));
        String description = str(req.get("description"));
        if (title.isEmpty() || category.isEmpty() || description.isEmpty()) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_POST",
                    "Vui lòng nhập đầy đủ Tiêu đề, Danh mục và Mô tả."
            );
        }

        int priceVnd = 0;
        if (req.get("priceVnd") != null) {
            try {
                priceVnd = Math.max(0, Integer.parseInt(String.valueOf(req.get("priceVnd")).replaceAll("[^0-9]", "")));
            } catch (NumberFormatException ignored) {
                priceVnd = 0;
            }
        }
        String priceLabel = str(req.get("priceLabel"));
        if (priceLabel.isEmpty()) {
            priceLabel = priceVnd == 0 ? "Miễn phí / Tặng" : formatVnd(priceVnd);
        }

        String contactPhone = str(req.get("contactPhone"));
        if (contactPhone.isEmpty()) {
            contactPhone = currentUser.getPhone() != null ? currentUser.getPhone() : "";
        }

        Instant now = Instant.now();
        MarketPost post = new MarketPost();
        post.setAuthorUser(currentUser);
        post.setTitle(title);
        post.setCategory(category);
        post.setPriceVnd(priceVnd);
        post.setPriceLabel(priceLabel);
        post.setItemCondition(strOrNull(req.get("itemCondition")));
        post.setDescription(description);
        post.setContactPhone(contactPhone.isEmpty() ? null : contactPhone);
        String mediaUrl = strOrNull(req.get("imageUrl"));
        if (mediaUrl == null) mediaUrl = strOrNull(req.get("mediaUrl"));
        post.setImageUrl(mediaUrl);
        post.setModerationStatus("pending");
        post.setCreatedAt(now);
        post.setUpdatedAt(now);

        MarketPost saved = marketPostRepository.saveAndFlush(post);
        return toDto(saved, currentUser.getId());
    }

    @Transactional
    public Map<String, Object> approve(Long id) {
        MarketPost post = marketPostRepository.findWithAuthorById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        post.setModerationStatus("approved");
        post.setUpdatedAt(Instant.now());
        return toDto(marketPostRepository.saveAndFlush(post), null);
    }

    @Transactional
    public Map<String, Object> markSold(Long id) {
        MarketPost post = marketPostRepository.findWithAuthorById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        post.setModerationStatus("sold");
        post.setUpdatedAt(Instant.now());
        return toDto(marketPostRepository.saveAndFlush(post), null);
    }

    @Transactional
    public void delete(Long id) {
        MarketPost post = marketPostRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bài đăng"));
        marketPostRepository.delete(post);
    }

    private User resolveUser(String emailOrCode) {
        return userRepository.findByEmailIgnoreCaseOrCodeIgnoreCase(emailOrCode, emailOrCode)
                .orElseThrow(() -> new AuthException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Không tìm thấy tài khoản"));
    }

    private Map<String, Object> toDto(MarketPost p, Long currentUserId) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("title", p.getTitle());
        m.put("category", p.getCategory());
        m.put("priceVnd", p.getPriceVnd());
        m.put("priceLabel", p.getPriceLabel() != null && !p.getPriceLabel().isBlank()
                ? p.getPriceLabel()
                : (p.getPriceVnd() == 0 ? "Miễn phí / Tặng" : formatVnd(p.getPriceVnd())));
        m.put("itemCondition", p.getItemCondition() != null ? p.getItemCondition() : "Còn tốt");
        m.put("description", p.getDescription());
        String phone = p.getContactPhone();
        if ((phone == null || phone.isBlank()) && p.getAuthorUser() != null) {
            phone = p.getAuthorUser().getPhone();
        }
        m.put("contactPhone", phone != null ? phone : "");
        String resolvedImg = p.getImageUrl() != null && !p.getImageUrl().isBlank()
                ? p.getImageUrl()
                : "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=60";
        m.put("imageUrl", resolvedImg);
        m.put("mediaType", inferMediaType(resolvedImg));
        m.put("moderationStatus", p.getModerationStatus());
        m.put("createdAt", p.getCreatedAt() != null ? p.getCreatedAt().toString() : null);
        m.put("createdAtFormatted", p.getCreatedAt() != null ? DATE_FMT.format(p.getCreatedAt()) : "");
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

    private String inferMediaType(String url) {
        if (url == null) return "IMAGE";
        String lower = url.toLowerCase();
        if (lower.endsWith(".mp4") || lower.endsWith(".mov") || lower.endsWith(".webm")) {
            return "VIDEO";
        }
        return "IMAGE";
    }

    private String formatVnd(int amount) {
        NumberFormat nf = NumberFormat.getInstance(Locale.forLanguageTag("vi-VN"));
        return nf.format(amount) + "đ";
    }

    private String str(Object o) {
        return o == null ? "" : String.valueOf(o).trim();
    }

    private String strOrNull(Object o) {
        String s = str(o);
        return s.isEmpty() ? null : s;
    }
}
