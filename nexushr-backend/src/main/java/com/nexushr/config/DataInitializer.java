package com.nexushr.config;

import com.nexushr.entity.Department;
import com.nexushr.entity.Employee;
import com.nexushr.entity.User;
import com.nexushr.repository.DepartmentRepository;
import com.nexushr.repository.EmployeeRepository;
import com.nexushr.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .name("System Admin")
                    .email("admin@nexushr.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role("ADMIN")
                    .build();
            userRepository.save(admin);

            User hr = User.builder()
                    .name("HR Manager")
                    .email("hr@nexushr.com")
                    .password(passwordEncoder.encode("hr123"))
                    .role("HR")
                    .build();
            userRepository.save(hr);

            Department dept = Department.builder()
                    .name("Human Resources")
                    .description("Department responsible for recruiting, training, and managing personnel.")
                    .build();
            dept = departmentRepository.save(dept);

            Employee hrEmp = Employee.builder()
                    .employeeCode("EMP001")
                    .firstName("HR")
                    .lastName("Manager")
                    .email("hr@nexushr.com")
                    .phone("1234567890")
                    .gender("Male")
                    .dob(LocalDate.of(1990, 1, 1))
                    .designation("HR Director")
                    .salary(80000.0)
                    .joiningDate(LocalDate.now())
                    .address("NexusHR Head Office")
                    .department(dept)
                    .user(hr)
                    .build();
            employeeRepository.save(hrEmp);

            System.out.println("Default Admin (admin@nexushr.com / admin123) and HR (hr@nexushr.com / hr123) accounts created.");
        }
    }
}
