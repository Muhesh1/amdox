package com.nexushr.service;

import com.nexushr.dto.DashboardDto;

public interface DashboardService {
    DashboardDto getDashboardStats(Long userId, String role);
}
