package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.service.LostFoundService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class LostFoundController {

    private final LostFoundService lostFoundService;

    public LostFoundController(LostFoundService lostFoundService) {
        this.lostFoundService = lostFoundService;
    }

    @GetMapping("/api/lost-found")
    public ResponseEntity<List<Map<String, Object>>> listForStudent(
            Authentication authentication,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String postType,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "false") boolean mineOnly
    ) {
        return ResponseEntity.ok(lostFoundService.getForStudent(
                authentication.getName(), status, postType, area, q, mineOnly
        ));
    }

    @PostMapping("/api/lost-found")
    public ResponseEntity<Map<String, Object>> createForStudent(
            Authentication authentication,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(lostFoundService.createForStudent(authentication.getName(), body));
    }

    @GetMapping("/api/lost-found/my-threads")
    public ResponseEntity<List<Map<String, Object>>> getMyThreads(Authentication authentication) {
        return ResponseEntity.ok(lostFoundService.getMyClaimThreads(authentication.getName()));
    }

    @PostMapping("/api/lost-found/{id}/claims")
    public ResponseEntity<Map<String, Object>> submitClaim(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(lostFoundService.submitClaim(authentication.getName(), id, body));
    }

    @GetMapping("/api/lost-found/{id}/claims")
    public ResponseEntity<List<Map<String, Object>>> listClaimsForOwner(
            Authentication authentication,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(lostFoundService.getClaimsForOwner(authentication.getName(), id));
    }

    @PutMapping("/api/lost-found/claims/{claimId}/approve")
    public ResponseEntity<Map<String, Object>> approveClaimByOwner(
            Authentication authentication,
            @PathVariable Long claimId
    ) {
        return ResponseEntity.ok(lostFoundService.approveClaimByOwner(authentication.getName(), claimId));
    }

    @PutMapping("/api/lost-found/claims/{claimId}/reject")
    public ResponseEntity<Map<String, Object>> rejectClaimByOwner(
            Authentication authentication,
            @PathVariable Long claimId
    ) {
        return ResponseEntity.ok(lostFoundService.rejectClaimByOwner(authentication.getName(), claimId));
    }

    @GetMapping("/api/lost-found/claims/{claimId}/messages")
    public ResponseEntity<List<Map<String, Object>>> getClaimMessages(
            Authentication authentication,
            @PathVariable Long claimId
    ) {
        return ResponseEntity.ok(lostFoundService.getClaimMessages(authentication.getName(), claimId, false));
    }

    @PostMapping("/api/lost-found/claims/{claimId}/messages")
    public ResponseEntity<Map<String, Object>> sendClaimMessage(
            Authentication authentication,
            @PathVariable Long claimId,
            @RequestBody Map<String, Object> body
    ) {
        Object msg = body != null ? body.get("message") : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(lostFoundService.sendClaimMessage(authentication.getName(), claimId, msg != null ? String.valueOf(msg) : ""));
    }

    @PutMapping("/api/lost-found/{id}/return")
    public ResponseEntity<Map<String, Object>> markReturnedByOwner(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body
    ) {
        return ResponseEntity.ok(lostFoundService.markReturnedByOwner(authentication.getName(), id, body));
    }

    @PostMapping("/api/lost-found/{id}/dispute")
    public ResponseEntity<Map<String, Object>> reportDispute(
            Authentication authentication,
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(lostFoundService.reportDispute(authentication.getName(), id, body));
    }

    @GetMapping("/api/admin/lost-found")
    public ResponseEntity<List<Map<String, Object>>> listForAdmin() {
        return ResponseEntity.ok(lostFoundService.getAllForAdmin());
    }

    @GetMapping("/api/admin/lost-found/{id}/claims")
    public ResponseEntity<List<Map<String, Object>>> listClaimsForAdmin(@PathVariable Long id) {
        return ResponseEntity.ok(lostFoundService.getClaimsForPost(id));
    }

    @PutMapping("/api/admin/lost-found/claims/{claimId}/approve")
    public ResponseEntity<Map<String, Object>> approveClaim(@PathVariable Long claimId) {
        return ResponseEntity.ok(lostFoundService.approveClaim(claimId));
    }

    @PutMapping("/api/admin/lost-found/claims/{claimId}/reject")
    public ResponseEntity<Map<String, Object>> rejectClaim(@PathVariable Long claimId) {
        return ResponseEntity.ok(lostFoundService.rejectClaim(claimId));
    }

    @PutMapping("/api/admin/lost-found/{id}/approve")
    public ResponseEntity<Map<String, Object>> approve(@PathVariable Long id) {
        return ResponseEntity.ok(lostFoundService.approve(id));
    }

    @PutMapping("/api/admin/lost-found/{id}/hide")
    public ResponseEntity<Map<String, Object>> hide(@PathVariable Long id) {
        return ResponseEntity.ok(lostFoundService.hidePost(id));
    }

    @PutMapping("/api/admin/lost-found/{id}/unhide")
    public ResponseEntity<Map<String, Object>> unhide(@PathVariable Long id) {
        return ResponseEntity.ok(lostFoundService.unhidePost(id));
    }

    @PutMapping("/api/admin/lost-found/{id}/resolve-dispute")
    public ResponseEntity<Map<String, Object>> resolveDispute(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.ok(lostFoundService.resolveDispute(id, body));
    }

    @GetMapping("/api/admin/lost-found/claims/{claimId}/messages")
    public ResponseEntity<List<Map<String, Object>>> getClaimMessagesForAdmin(@PathVariable Long claimId) {
        return ResponseEntity.ok(lostFoundService.getClaimMessages(null, claimId, true));
    }

    @PutMapping("/api/admin/lost-found/{id}/return")
    public ResponseEntity<Map<String, Object>> markReturned(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body
    ) {
        return ResponseEntity.ok(lostFoundService.markReturned(id, body));
    }

    @DeleteMapping("/api/admin/lost-found/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        lostFoundService.delete(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa tin đồ thất lạc", "DELETED"));
    }
}
