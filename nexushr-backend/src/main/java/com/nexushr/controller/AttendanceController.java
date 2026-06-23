package com.nexushr.controller;

import com.nexushr.config.CustomUserDetails;
import com.nexushr.dto.AttendanceDto;
import com.nexushr.dto.EmployeeDto;
import com.nexushr.service.AttendanceService;
import com.nexushr.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private EmployeeService employeeService;

    @PostMapping("/check-in")
    public ResponseEntity<AttendanceDto> checkIn(@AuthenticationPrincipal CustomUserDetails userDetails) {
        EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
        AttendanceDto checkInRecord = attendanceService.checkIn(empDto.getId());
        return ResponseEntity.ok(checkInRecord);
    }

    @PostMapping("/check-out")
    public ResponseEntity<AttendanceDto> checkOut(@AuthenticationPrincipal CustomUserDetails userDetails) {
        EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
        AttendanceDto checkOutRecord = attendanceService.checkOut(empDto.getId());
        return ResponseEntity.ok(checkOutRecord);
    }

    @GetMapping("/status")
    public ResponseEntity<AttendanceDto> getTodayStatus(@AuthenticationPrincipal CustomUserDetails userDetails) {
        EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
        AttendanceDto status = attendanceService.getTodayAttendanceStatus(empDto.getId());
        return ResponseEntity.ok(status);
    }

    @GetMapping
    public ResponseEntity<List<AttendanceDto>> getAllAttendance(@AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
            List<AttendanceDto> personal = attendanceService.getEmployeeAttendanceHistory(empDto.getId());
            return ResponseEntity.ok(personal);
        }
        List<AttendanceDto> allRecords = attendanceService.getAllAttendanceRecords();
        return ResponseEntity.ok(allRecords);
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<AttendanceDto>> getEmployeeHistory(@PathVariable Long employeeId,
                                                                  @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
            if (!empDto.getId().equals(employeeId)) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
        }
        List<AttendanceDto> history = attendanceService.getEmployeeAttendanceHistory(employeeId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/report")
    public ResponseEntity<List<AttendanceDto>> getMonthlyReport(@RequestParam Long employeeId,
                                                                @RequestParam int year,
                                                                @RequestParam int month,
                                                                @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
            if (!empDto.getId().equals(employeeId)) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
        }
        List<AttendanceDto> report = attendanceService.getMonthlyAttendanceReport(employeeId, year, month);
        return ResponseEntity.ok(report);
    }
}
