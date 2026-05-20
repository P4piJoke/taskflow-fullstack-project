package com.ppjk.taskflow_api.controller;

import com.ppjk.taskflow_api.dto.AuthDtos;
import com.ppjk.taskflow_api.model.User;
import com.ppjk.taskflow_api.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String BEARER = "Bearer";
    private static final int EXPIRES_IN = 900;
    private static final String PREFERRED_USERNAME = "preferred_username";
    private static final String EMAIL = "email";
    private static final String REALM_ACCESS = "realm_access";
    private static final String ROLES = "roles";
    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthDtos.TokenResponse> login(@Valid @RequestBody AuthDtos.LoginRequest req) {
        AuthService.TokenPair tokens = authService.login(req.username(), req.password());
        User user = authService.loadByUsername(req.username());

        AuthDtos.UserInfo userInfo = new AuthDtos.UserInfo(user.getId(), user.getUsername(), user.getEmail(), user.getRoles());
        AuthDtos.TokenResponse tokenResponse =
                new AuthDtos.TokenResponse(tokens.accessToken(), tokens.refreshToken(), BEARER, EXPIRES_IN, userInfo);
        return ResponseEntity.ok(tokenResponse);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthDtos.RefreshTokenResponse> refresh(@Valid @RequestBody AuthDtos.RefreshRequest req) {
        AuthService.TokenPair tokens = authService.refresh(req.refreshToken());
        AuthDtos.RefreshTokenResponse refreshTokenResponse =
                new AuthDtos.RefreshTokenResponse(tokens.accessToken(), tokens.refreshToken(), BEARER, EXPIRES_IN);

        return ResponseEntity.ok(refreshTokenResponse);
    }

    // Returns current user from JWT claims — no DB call needed
    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal Jwt jwt) {
        AuthDtos.UserInfo userInfo =
                new AuthDtos.UserInfo(jwt.getSubject(), jwt.getClaimAsString(PREFERRED_USERNAME), jwt.getClaimAsString(EMAIL), extractRoles(jwt));

        return ResponseEntity.ok(userInfo);
    }

    @SuppressWarnings("unchecked")
    private List<String> extractRoles(Jwt jwt) {
        var realmAccess = jwt.getClaimAsMap(REALM_ACCESS);
        if (realmAccess == null) return List.of();
        return (List<String>) realmAccess.getOrDefault(ROLES, List.of());
    }
}
