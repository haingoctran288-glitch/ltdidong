package com.unistudent.api.controller;

import com.unistudent.api.dto.AttendanceOverviewResponse;
import com.unistudent.api.dto.AttendanceSessionDto;
import com.unistudent.api.dto.ManualAttendanceRequest;
import com.unistudent.api.dto.OpenRotateQrRequest;
import com.unistudent.api.service.AttendanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/attendance")
public class AdminAttendanceController {

    private final AttendanceService attendanceService;

    public AdminAttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping("/overview")
    public ResponseEntity<AttendanceOverviewResponse> getOverview() {
        return ResponseEntity.ok(attendanceService.getOverview());
    }

    @PostMapping("/sessions/open-or-rotate")
    public ResponseEntity<AttendanceSessionDto> openOrRotateQr(@RequestBody OpenRotateQrRequest request) {
        return ResponseEntity.ok(attendanceService.openOrRotateQr(request));
    }

    @PostMapping("/sessions/{sessionId}/rotate-qr")
    public ResponseEntity<AttendanceSessionDto> rotateQr(@PathVariable Long sessionId) {
        return ResponseEntity.ok(attendanceService.rotateQr(sessionId));
    }

    @PostMapping("/sessions/{sessionId}/stop-qr")
    public ResponseEntity<AttendanceSessionDto> stopQr(@PathVariable Long sessionId) {
        return ResponseEntity.ok(attendanceService.stopQr(sessionId));
    }

    @PutMapping("/records")
    public ResponseEntity<AttendanceSessionDto> saveManualAttendance(@RequestBody ManualAttendanceRequest request) {
        return ResponseEntity.ok(attendanceService.saveManualAttendance(request));
    }
}
