package com.csc340.toolpool.controller;

import com.csc340.toolpool.dto.ReportRequest;
import com.csc340.toolpool.dto.ReportResponse;
import com.csc340.toolpool.dto.ReportStatusUpdateRequest;
import com.csc340.toolpool.entity.User;
import com.csc340.toolpool.service.AuthService;
import com.csc340.toolpool.service.ForbiddenException;
import com.csc340.toolpool.service.ReportService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

// Maps report requests to the report service (issue #42).
// Creating a report is nested under the reported user; admin actions are under /api/reports.
@RestController
@RequestMapping("/api")
public class ReportController {

    private final ReportService reportService;
    private final AuthService authService;

    public ReportController(ReportService reportService, AuthService authService) {
        this.reportService = reportService;
        this.authService = authService;
    }

    // POST /api/users/{id}/reports -> 201, 400 if reason blank or self-report, 401 if not logged in,
    // 403 if reporterId isn't the logged-in user, 404 if a user is missing.
    // Users report from another user's profile page, and can only file reports as themselves.
    @PostMapping("/users/{id}/reports")
    public ResponseEntity<ReportResponse> createReport(@PathVariable Long id,
            @Valid @RequestBody ReportRequest request, HttpServletRequest httpRequest) {
        User me = authService.requireLoggedIn(httpRequest);
        if (!me.getId().equals(request.reporterId())) {
            throw new ForbiddenException("You can only file reports as yourself.");
        }
        ReportResponse report = reportService.createReport(id, request);
        return ResponseEntity.created(URI.create("/api/reports/" + report.id())).body(report);
    }

    // ----- Admin only: 401 if not logged in, 403 if not an ADMIN -----

    // GET /api/reports -> 200. Optional ?status=OPEN or ?status=RESOLVED (400 if anything else).
    @GetMapping("/reports")
    public List<ReportResponse> listReports(@RequestParam(required = false) String status,
            HttpServletRequest httpRequest) {
        authService.requireAdmin(httpRequest);
        return reportService.listReports(status);
    }

    // PUT /api/reports/{id} -> 200, 400 if invalid status, 404 if missing.
    @PutMapping("/reports/{id}")
    public ReportResponse updateStatus(@PathVariable Long id,
            @Valid @RequestBody ReportStatusUpdateRequest request, HttpServletRequest httpRequest) {
        authService.requireAdmin(httpRequest);
        return reportService.updateStatus(id, request);
    }
}
