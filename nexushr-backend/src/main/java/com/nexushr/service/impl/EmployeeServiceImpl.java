package com.nexushr.service.impl;

import com.nexushr.dto.EmployeeDto;
import com.nexushr.entity.Department;
import com.nexushr.entity.Employee;
import com.nexushr.entity.User;
import com.nexushr.exception.BadRequestException;
import com.nexushr.exception.ResourceNotFoundException;
import com.nexushr.repository.DepartmentRepository;
import com.nexushr.repository.EmployeeRepository;
import com.nexushr.repository.UserRepository;
import com.nexushr.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class EmployeeServiceImpl implements EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public EmployeeDto createEmployee(EmployeeDto employeeDto) {
        if (employeeRepository.existsByEmployeeCode(employeeDto.getEmployeeCode())) {
            throw new BadRequestException("Employee Code already exists.");
        }
        if (employeeRepository.existsByEmail(employeeDto.getEmail())) {
            throw new BadRequestException("Employee Email already exists.");
        }

        User user = null;
        if (employeeDto.getUserId() != null) {
            user = userRepository.findById(employeeDto.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + employeeDto.getUserId()));
        } else {
            String email = employeeDto.getEmail();
            Optional<User> existingUser = userRepository.findByEmail(email);
            if (existingUser.isPresent()) {
                user = existingUser.get();
            } else {
                String rawPassword = employeeDto.getPassword() != null && !employeeDto.getPassword().isEmpty() 
                        ? employeeDto.getPassword() : "Welcome@123";
                String role = employeeDto.getRole() != null && !employeeDto.getRole().isEmpty() 
                        ? employeeDto.getRole().toUpperCase() : "EMPLOYEE";
                
                user = User.builder()
                        .name(employeeDto.getFirstName() + " " + employeeDto.getLastName())
                        .email(email)
                        .password(passwordEncoder.encode(rawPassword))
                        .role(role)
                        .build();
                user = userRepository.save(user);
            }
        }

        Department department = null;
        if (employeeDto.getDepartmentId() != null) {
            department = departmentRepository.findById(employeeDto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + employeeDto.getDepartmentId()));
        }

        Employee employee = Employee.builder()
                .employeeCode(employeeDto.getEmployeeCode())
                .firstName(employeeDto.getFirstName())
                .lastName(employeeDto.getLastName())
                .email(employeeDto.getEmail())
                .phone(employeeDto.getPhone())
                .gender(employeeDto.getGender())
                .dob(employeeDto.getDob())
                .designation(employeeDto.getDesignation())
                .salary(employeeDto.getSalary())
                .joiningDate(employeeDto.getJoiningDate())
                .address(employeeDto.getAddress())
                .department(department)
                .user(user)
                .build();

        Employee savedEmployee = employeeRepository.save(employee);
        return mapToDto(savedEmployee);
    }

    @Override
    @Transactional
    public EmployeeDto updateEmployee(Long id, EmployeeDto employeeDto) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (!employee.getEmployeeCode().equals(employeeDto.getEmployeeCode()) && 
                employeeRepository.existsByEmployeeCode(employeeDto.getEmployeeCode())) {
            throw new BadRequestException("Employee Code already exists.");
        }
        if (!employee.getEmail().equals(employeeDto.getEmail()) && 
                employeeRepository.existsByEmail(employeeDto.getEmail())) {
            throw new BadRequestException("Employee Email already exists.");
        }

        Department department = null;
        if (employeeDto.getDepartmentId() != null) {
            department = departmentRepository.findById(employeeDto.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + employeeDto.getDepartmentId()));
        }

        employee.setEmployeeCode(employeeDto.getEmployeeCode());
        employee.setFirstName(employeeDto.getFirstName());
        employee.setLastName(employeeDto.getLastName());
        employee.setEmail(employeeDto.getEmail());
        employee.setPhone(employeeDto.getPhone());
        employee.setGender(employeeDto.getGender());
        employee.setDob(employeeDto.getDob());
        employee.setDesignation(employeeDto.getDesignation());
        employee.setSalary(employeeDto.getSalary());
        employee.setJoiningDate(employeeDto.getJoiningDate());
        employee.setAddress(employeeDto.getAddress());
        employee.setDepartment(department);

        if (employee.getUser() != null) {
            User user = employee.getUser();
            user.setName(employeeDto.getFirstName() + " " + employeeDto.getLastName());
            user.setEmail(employeeDto.getEmail());
            if (employeeDto.getRole() != null && !employeeDto.getRole().isEmpty()) {
                user.setRole(employeeDto.getRole().toUpperCase());
            }
            userRepository.save(user);
        }

        Employee updatedEmployee = employeeRepository.save(employee);
        return mapToDto(updatedEmployee);
    }

    @Override
    @Transactional
    public void deleteEmployee(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        
        User user = employee.getUser();
        employeeRepository.delete(employee);
        if (user != null) {
            userRepository.delete(user);
        }
    }

    @Override
    public EmployeeDto getEmployeeById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return mapToDto(employee);
    }

    @Override
    public List<EmployeeDto> getAllEmployees() {
        return employeeRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<EmployeeDto> searchEmployees(String keyword) {
        return employeeRepository.searchEmployees(keyword).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Override
    public EmployeeDto getEmployeeByUserId(Long userId) {
        Employee employee = employeeRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found for user id: " + userId));
        return mapToDto(employee);
    }

    private EmployeeDto mapToDto(Employee employee) {
        return EmployeeDto.builder()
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
                .userId(employee.getUser() != null ? employee.getUser().getId() : null)
                .role(employee.getUser() != null ? employee.getUser().getRole() : null)
                .build();
    }
}
