package com.unistudent.api.controller;

import com.unistudent.api.exception.AuthException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private static final Set<String> IMAGE_EXTS = Set.of("jpg", "jpeg", "png", "webp");
    private static final Set<String> VIDEO_EXTS = Set.of("mp4", "mov", "webm");
    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
    private static final long MAX_VIDEO_BYTES = 25L * 1024 * 1024;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> upload(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "EMPTY_FILE", "Vui lòng chọn tệp ảnh hoặc video để tải lên.");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
        String ext = extractExtension(originalName);
        if (ext.isEmpty()) {
            ext = inferExtFromContentType(file.getContentType());
        }

        boolean isImage = IMAGE_EXTS.contains(ext);
        boolean isVideo = VIDEO_EXTS.contains(ext);
        if (!isImage && !isVideo) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "UNSUPPORTED_MEDIA",
                    "Chỉ hỗ trợ ảnh (JPG, PNG, WEBP) hoặc video (MP4, MOV, WEBM)."
            );
        }

        if (isImage && file.getSize() > MAX_IMAGE_BYTES) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "FILE_TOO_LARGE", "Dung lượng ảnh tối đa là 5MB.");
        }
        if (isVideo && file.getSize() > MAX_VIDEO_BYTES) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "FILE_TOO_LARGE", "Dung lượng video tối đa là 25MB.");
        }

        String storedName = UUID.randomUUID() + "." + ext;
        Path dirPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(dirPath);
            Path target = dirPath.resolve(storedName);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new AuthException(HttpStatus.INTERNAL_SERVER_ERROR, "UPLOAD_FAILED", "Không thể lưu tệp tải lên.");
        }

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("url", "/uploads/" + storedName);
        body.put("mediaType", isVideo ? "VIDEO" : "IMAGE");
        body.put("fileName", storedName);
        body.put("size", file.getSize());
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    private String extractExtension(String name) {
        int idx = name.lastIndexOf('.');
        if (idx < 0 || idx == name.length() - 1) return "";
        return name.substring(idx + 1).trim().toLowerCase();
    }

    private String inferExtFromContentType(String ct) {
        if (ct == null) return "";
        String lower = ct.toLowerCase();
        if (lower.contains("jpeg") || lower.contains("jpg")) return "jpg";
        if (lower.contains("png")) return "png";
        if (lower.contains("webp")) return "webp";
        if (lower.contains("mp4")) return "mp4";
        if (lower.contains("quicktime") || lower.contains("mov")) return "mov";
        if (lower.contains("webm")) return "webm";
        return "";
    }
}
