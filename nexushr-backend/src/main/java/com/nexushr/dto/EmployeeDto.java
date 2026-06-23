package com.nexushr.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EmployeeDto {
    private Long id;

    @NotBlank(message = "Employee code is required")
    private String employeeCode;

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    private String phone;
    private String gender;
    private LocalDate dob;
    private String designation;
    private Double salary;
    private LocalDate joiningDate;
    private String address;

    private Long departmentId;
    private String departmentName;

    private Long userId;
    
    // Fields for optional user account provisioning during employee creation
    private String password;
    private String role; // ADMIN, HR, EMPLOYEE
}
