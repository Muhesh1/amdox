package com.nexushr.service;

import com.nexushr.dto.AttendanceDto;
import java.util.List;

public interface AttendanceService {
    AttendanceDto checkIn(Long employeeId);
    AttendanceDto checkOut(Long employeeId);
    AttendanceDto getTodayAttendanceStatus(Long employeeId);
    List<AttendanceDto> getEmployeeAttendanceHistory(Long employeeId);
    List<AttendanceDto> getAllAttendanceRecords();
    List<AttendanceDto> getMonthlyAttendanceReport(Long employeeId, int year, int month);
}
