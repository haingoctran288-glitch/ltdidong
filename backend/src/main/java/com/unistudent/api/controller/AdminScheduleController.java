package com.unistudent.api.controller;

import com.unistudent.api.dto.ApiMessageResponse;
import com.unistudent.api.dto.ScheduleCancelDateRequest;
import com.unistudent.api.dto.ScheduleRequest;
import com.unistudent.api.dto.ScheduleResponse;
import com.unistudent.api.service.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/schedules")
public class AdminScheduleController {

    private final ScheduleService scheduleService;

    public AdminScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @GetMapping
    public ResponseEntity<List<ScheduleResponse>> list() {
        return ResponseEntity.ok(scheduleService.getAllSchedules());
    }

    @PostMapping
    public ResponseEntity<ScheduleResponse> create(@Valid @RequestBody ScheduleRequest req) {
        return ResponseEntity.ok(scheduleService.createSchedule(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ScheduleResponse> update(@PathVariable Long id, @Valid @RequestBody ScheduleRequest req) {
        return ResponseEntity.ok(scheduleService.updateSchedule(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessageResponse> delete(@PathVariable Long id) {
        scheduleService.deleteSchedule(id);
        return ResponseEntity.ok(new ApiMessageResponse("Đã xóa lịch thành công", "DELETED"));
    }

    @PostMapping("/{id}/cancel-date")
    public ResponseEntity<ScheduleResponse> cancelDate(
            @PathVariable Long id,
            @RequestBody(required = false) ScheduleCancelDateRequest req) {
        return ResponseEntity.ok(scheduleService.cancelDateOrSchedule(id, req));
    }

    @DeleteMapping("/{id}/cancel-date")
    public ResponseEntity<ScheduleResponse> restoreDate(
            @PathVariable Long id,
            @RequestParam(required = false) String date) {
        return ResponseEntity.ok(scheduleService.restoreDateOrSchedule(id, date));
    }
}
