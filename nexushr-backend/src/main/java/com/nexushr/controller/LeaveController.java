package com.nexushr.controller;

import com.nexushr.config.CustomUserDetails;
import com.nexushr.dto.EmployeeDto;
import com.nexushr.dto.LeaveRequestDto;
import com.nexushr.service.EmployeeService;
import com.nexushr.service.LeaveService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private EmployeeService employeeService;

    @PostMapping
    public ResponseEntity<?> applyLeave(@Valid @RequestBody LeaveRequestDto leaveRequestDto,
                                        @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
            leaveRequestDto.setEmployeeId(empDto.getId());
        }
        
        LeaveRequestDto applied = leaveService.applyLeave(leaveRequestDto);
        return new ResponseEntity<>(applied, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<LeaveRequestDto>> getAllLeaves(@AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
            List<LeaveRequestDto> personalLeaves = leaveService.getLeaveHistoryByEmployeeId(empDto.getId());
            return ResponseEntity.ok(personalLeaves);
        }
        List<LeaveRequestDto> leaves = leaveService.getAllLeaves();
        return ResponseEntity.ok(leaves);
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<LeaveRequestDto>> getLeaveHistory(@PathVariable Long employeeId,
                                                                 @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            EmployeeDto empDto = employeeService.getEmployeeByUserId(userDetails.getUser().getId());
            if (!empDto.getId().equals(employeeId)) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
        }
        List<LeaveRequestDto> history = leaveService.getLeaveHistoryByEmployeeId(employeeId);
        return ResponseEntity.ok(history);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<LeaveRequestDto> updateLeaveStatus(@PathVariable Long id, @RequestParam String status) {
        LeaveRequestDto updated = leaveService.updateLeaveStatus(id, status);
        return ResponseEntity.ok(updated);
    }
}
