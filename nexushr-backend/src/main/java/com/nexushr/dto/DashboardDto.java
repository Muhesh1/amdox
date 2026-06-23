package com.nexushr.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardDto {
    private Long totalEmployees;
    private Long totalDepartments;
    private Long totalLeaveRequests;
    private Long pendingLeaves;
    private Long approvedLeaves;
    private Long rejectedLeaves;

    // HR breakdown
    private Map<String, Long> departmentWiseEmployeeCount;
    private Map<String, Long> leaveTypeDistribution;

    // Employee specific breakdown
    private EmployeeDto employeeProfile;
    private Long presentCount;
    private Long lateCount;
    private Long absentCount;
    private Long personalPendingLeaves;
    private Long personalApprovedLeaves;
    private Long personalRejectedLeaves;
}
