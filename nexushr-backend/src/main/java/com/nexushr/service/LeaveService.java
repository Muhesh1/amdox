package com.nexushr.service;

import com.nexushr.dto.LeaveRequestDto;
import java.util.List;

public interface LeaveService {
    LeaveRequestDto applyLeave(LeaveRequestDto leaveRequestDto);
    LeaveRequestDto updateLeaveStatus(Long id, String status);
    LeaveRequestDto getLeaveById(Long id);
    List<LeaveRequestDto> getAllLeaves();
    List<LeaveRequestDto> getLeaveHistoryByEmployeeId(Long employeeId);
}
