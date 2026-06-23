package com.nexushr.controller;

import com.nexushr.config.CustomUserDetails;
import com.nexushr.dto.EmployeeDto;
import com.nexushr.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<EmployeeDto> createEmployee(@Valid @RequestBody EmployeeDto employeeDto) {
        EmployeeDto created = employeeService.createEmployee(employeeDto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<EmployeeDto> updateEmployee(@PathVariable Long id, 
                                                       @Valid @RequestBody EmployeeDto employeeDto,
                                                       @AuthenticationPrincipal CustomUserDetails userDetails) {
        // Enforce: only ADMIN/HR or self can update
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            EmployeeDto existing = employeeService.getEmployeeById(id);
            if (!existing.getUserId().equals(userDetails.getUser().getId())) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
        }
        EmployeeDto updated = employeeService.updateEmployee(id, employeeDto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<String> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ResponseEntity.ok("Employee deleted successfully!");
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmployeeDto> getEmployeeById(@PathVariable Long id,
                                                       @AuthenticationPrincipal CustomUserDetails userDetails) {
        // Enforce: only ADMIN/HR or self can view details
        EmployeeDto employeeDto = employeeService.getEmployeeById(id);
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            if (!employeeDto.getUserId().equals(userDetails.getUser().getId())) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
        }
        return ResponseEntity.ok(employeeDto);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<EmployeeDto>> getAllEmployees() {
        List<EmployeeDto> employees = employeeService.getAllEmployees();
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/search")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR')")
    public ResponseEntity<List<EmployeeDto>> searchEmployees(@RequestParam String keyword) {
        List<EmployeeDto> employees = employeeService.searchEmployees(keyword);
        return ResponseEntity.ok(employees);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<EmployeeDto> getEmployeeByUserId(@PathVariable Long userId,
                                                           @AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails.getUser().getRole().equals("EMPLOYEE")) {
            if (!userId.equals(userDetails.getUser().getId())) {
                return new ResponseEntity<>(HttpStatus.FORBIDDEN);
            }
        }
        EmployeeDto employeeDto = employeeService.getEmployeeByUserId(userId);
        return ResponseEntity.ok(employeeDto);
    }
}
