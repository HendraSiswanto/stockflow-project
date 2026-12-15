package com.hendra.stockflow.backend.service;

import com.hendra.stockflow.backend.model.dto.request.LoginRequest;
import com.hendra.stockflow.backend.model.dto.request.RegisterRequest;
import com.hendra.stockflow.backend.model.dto.response.AuthResponse;
import com.hendra.stockflow.backend.model.entity.User;
import com.hendra.stockflow.backend.repository.UserRepository;
import com.hendra.stockflow.backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthResponse register(RegisterRequest request) {
        AuthResponse response;

        if (userRepository.existsByUsername(request.getUsername())) {
            response = new AuthResponse(false, null, request.getUsername(), null, null, "Username sudah digunakan");
        } else {
            User newUser = new User();
            newUser.setUsername(request.getUsername());
            newUser.setPassword(passwordEncoder.encode(request.getPassword())); // Hash password
            newUser.setFullName(request.getFullName());
            newUser.setRole(request.getRole() != null ? request.getRole().toUpperCase() : "KASIR");

            User savedUser = userRepository.save(newUser);
            String token = jwtUtil.generateToken(savedUser.getUsername(), savedUser.getRole());

            response = new AuthResponse(true, token, savedUser.getUsername(), savedUser.getFullName(), savedUser.getRole(), "Registrasi berhasil");
        }

        return response;
    }

    public AuthResponse login(LoginRequest request) {
        AuthResponse response;
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());

        if (userOpt.isPresent() && passwordEncoder.matches(request.getPassword(), userOpt.get().getPassword())) {
            User user = userOpt.get();
            String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
            response = new AuthResponse(true, token, user.getUsername(), user.getFullName(), user.getRole(), "Login berhasil");
        } else {
            response = new AuthResponse(false, request.getUsername(), null, null, null, "Username atau password salah");
        }

        return response;
    }
}
