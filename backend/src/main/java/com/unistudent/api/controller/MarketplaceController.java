package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.service.MarketService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class MarketplaceController {

    private final MarketService marketService;

    public MarketplaceController(MarketService marketService) {
        this.marketService = marketService;
    }

    @GetMapping("/api/marketplace")
    public ResponseEntity<List<Map<String, Object>>> listForStudent(
            Authentication authentication,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "false") boolean mineOnly
    ) {
        return ResponseEntity.ok(marketService.getForStudent(
                authentication.getName(), status, category, q, mineOnly
        ));
    }

    @PostMapping("/api/marketplace")
    public ResponseEntity<Map<String, Object>> createForStudent(
            Authentication authentication,
            @RequestBody Map<String, Object> body
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(marketService.createForStudent(authentication.getName(), body));
    }

    @GetMapping("/api/admin/marketplace")
    public ResponseEntity<List<Map<String, Object>>> listForAdmin() {
        return ResponseEntity.ok(marketService.getAllForAdmin());
    }

    @PutMapping("/api/admin/marketplace/{id}/approve")
    public ResponseEntity<Map<String, Object>> approve(@PathVariable Long id) {
        return ResponseEntity.ok(marketService.approve(id));
    }

    @PutMapping("/api/admin/marketplace/{id}/sold")
    public ResponseEntity<Map<String, Object>> markSold(@PathVariable Long id) {
        return ResponseEntity.ok(marketService.markSold(id));
    }

    @DeleteMapping("/api/admin/marketplace/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        marketService.delete(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa bài chợ sinh viên", "DELETED"));
    }
}
