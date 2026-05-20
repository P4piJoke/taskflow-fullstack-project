package com.ppjk.taskflow_api.service;

import com.ppjk.taskflow_api.model.User;
import com.ppjk.taskflow_api.repository.UserRepository;
import com.ppjk.taskflow_api.security.JwtUtils;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public record TokenPair(String accessToken, String refreshToken) {}

    public TokenPair login(String username, String password) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        return new TokenPair(
                jwtUtils.generateAccessToken(user),
                jwtUtils.generateRefreshToken(user)
        );
    }

    public TokenPair refresh(String refreshToken) {
        if (!jwtUtils.isRefreshToken(refreshToken)) {
            throw new BadCredentialsException("Invalid refresh token");
        }
        Claims claims = jwtUtils.parseToken(refreshToken);
        User user = userRepository.findById(claims.getSubject())
                .orElseThrow(() -> new BadCredentialsException("User not found"));

        return new TokenPair(
                jwtUtils.generateAccessToken(user),
                jwtUtils.generateRefreshToken(user)  // refresh token rotation
        );
    }

    public User loadByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new BadCredentialsException("User not found"));
    }
}
