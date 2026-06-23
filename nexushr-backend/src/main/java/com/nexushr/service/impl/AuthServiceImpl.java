package com.nexushr.service.impl;

import com.nexushr.dto.AuthResponse;
import com.nexushr.dto.LoginRequest;
import com.nexushr.dto.RegisterRequest;
import com.nexushr.entity.Employee;
import com.nexushr.entity.User;
import com.nexushr.exception.BadRequestException;
import com.nexushr.repository.EmployeeRepository;
import com.nexushr.repository.UserRepository;
import com.nexushr.service.AuthService;
import com.nexushr.util.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Override
    public AuthResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getEmail(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        
        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(() -> new BadRequestException("User not found with email: " + loginRequest.getEmail()));

        String jwt = tokenProvider.generateToken(authentication);

        Long employeeId = null;
        Optional<Employee> employeeOpt = employeeRepository.findByUserId(user.getId());
        if (employeeOpt.isPresent()) {
            employeeId = employeeOpt.get().getId();
        }

        return new AuthResponse(jwt, user.getId(), user.getName(), user.getEmail(), user.getRole(), employeeId);
    }

    @Override
    public void register(RegisterRequest registerRequest) {
        if (userRepository.existsByEmail(registerRequest.getEmail())) {
            throw new BadRequestException("Email address already in use.");
        }

        String role = registerRequest.getRole();
        if (role == null || role.trim().isEmpty()) {
            role = "EMPLOYEE";
        } else {
            role = role.toUpperCase();
            if (!role.equals("ADMIN") && !role.equals("HR") && !role.equals("EMPLOYEE")) {
                throw new BadRequestException("Invalid role. Role must be ADMIN, HR, or EMPLOYEE.");
            }
        }

        User user = User.builder()
                .name(registerRequest.getName())
                .email(registerRequest.getEmail())
                .password(passwordEncoder.encode(registerRequest.getPassword()))
                .role(role)
                .build();

        userRepository.save(user);
    }
}
