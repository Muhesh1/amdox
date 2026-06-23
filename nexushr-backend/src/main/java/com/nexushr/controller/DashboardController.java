package com.nexushr.controller;

import com.nexushr.config.CustomUserDetails;
import com.nexushr.dto.DashboardDto;
import com.nexushr.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardDto> getDashboardStats(@AuthenticationPrincipal CustomUserDetails userDetails) {
        DashboardDto stats = dashboardService.getDashboardStats(
                userDetails.getUser().getId(),
                userDetails.getUser().getRole()
        );
        return ResponseEntity.ok(stats);
    }
}
