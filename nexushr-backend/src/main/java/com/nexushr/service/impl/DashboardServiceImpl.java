package com.nexushr.service.impl;

import com.nexushr.dto.DashboardDto;
import com.nexushr.dto.EmployeeDto;
import com.nexushr.entity.Attendance;
import com.nexushr.entity.Department;
import com.nexushr.entity.Employee;
import com.nexushr.entity.LeaveRequest;
import com.nexushr.exception.ResourceNotFoundException;
import com.nexushr.repository.*;
import com.nexushr.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardServiceImpl implements DashboardService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private LeaveRequestRepository leaveRequestRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Override
    public DashboardDto getDashboardStats(Long userId, String role) {
        DashboardDto.DashboardDtoBuilder builder = DashboardDto.builder();

        if ("ADMIN".equals(role) || "HR".equals(role)) {
            long totalEmployees = employeeRepository.count();
            long totalDepartments = departmentRepository.count();
            long totalLeaves = leaveRequestRepository.count();
            long pendingLeaves = leaveRequestRepository.countByStatus("PENDING");
            long approvedLeaves = leaveRequestRepository.countByStatus("APPROVED");
            long rejectedLeaves = leaveRequestRepository.countByStatus("REJECTED");

            builder.totalEmployees(totalEmployees)
                   .totalDepartments(totalDepartments)
                   .totalLeaveRequests(totalLeaves)
                   .pendingLeaves(pendingLeaves)
                   .approvedLeaves(approvedLeaves)
                   .rejectedLeaves(rejectedLeaves);

            Map<String, Long> deptCounts = new HashMap<>();
            List<Department> departments = departmentRepository.findAll();
            for (Department dept : departments) {
                deptCounts.put(dept.getName(), employeeRepository.countByDepartmentId(dept.getId()));
            }
            builder.departmentWiseEmployeeCount(deptCounts);

            Map<String, Long> leaveTypes = new HashMap<>();
            List<LeaveRequest> leaves = leaveRequestRepository.findAll();
            for (LeaveRequest leave : leaves) {
                leaveTypes.put(leave.getLeaveType(), leaveTypes.getOrDefault(leave.getLeaveType(), 0L) + 1);
            }
            builder.leaveTypeDistribution(leaveTypes);

        } else if ("EMPLOYEE".equals(role)) {
            Employee employee = employeeRepository.findByUserId(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found for user: " + userId));

            EmployeeDto empDto = EmployeeDto.builder()
                    .id(employee.getId())
                    .employeeCode(employee.getEmployeeCode())
                    .firstName(employee.getFirstName())
                    .lastName(employee.getLastName())
                    .email(employee.getEmail())
                    .phone(employee.getPhone())
                    .gender(employee.getGender())
                    .dob(employee.getDob())
                    .designation(employee.getDesignation())
                    .salary(employee.getSalary())
                    .joiningDate(employee.getJoiningDate())
                    .address(employee.getAddress())
                    .departmentId(employee.getDepartment() != null ? employee.getDepartment().getId() : null)
                    .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : null)
                    .build();

            builder.employeeProfile(empDto);

            List<LeaveRequest> personalLeaves = leaveRequestRepository.findByEmployeeId(employee.getId());
            long personalPending = personalLeaves.stream().filter(l -> "PENDING".equals(l.getStatus())).count();
            long personalApproved = personalLeaves.stream().filter(l -> "APPROVED".equals(l.getStatus())).count();
            long personalRejected = personalLeaves.stream().filter(l -> "REJECTED".equals(l.getStatus())).count();

            builder.personalPendingLeaves(personalPending)
                   .personalApprovedLeaves(personalApproved)
                   .personalRejectedLeaves(personalRejected);

            List<Attendance> personalAttendance = attendanceRepository.findByEmployeeId(employee.getId());
            long present = personalAttendance.stream().filter(a -> "PRESENT".equals(a.getStatus())).count();
            long late = personalAttendance.stream().filter(a -> "LATE".equals(a.getStatus())).count();
            long absent = personalAttendance.stream().filter(a -> "ABSENT".equals(a.getStatus())).count();

            builder.presentCount(present)
                   .lateCount(late)
                   .absentCount(absent);
        }

        return builder.build();
    }
}
