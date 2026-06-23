package com.nexushr.service;

import com.nexushr.dto.AuthResponse;
import com.nexushr.dto.LoginRequest;
import com.nexushr.dto.RegisterRequest;

public interface AuthService {
    AuthResponse login(LoginRequest loginRequest);
    void register(RegisterRequest registerRequest);
}
