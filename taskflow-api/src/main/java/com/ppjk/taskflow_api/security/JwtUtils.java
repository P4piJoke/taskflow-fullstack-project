package com.ppjk.taskflow_api.security;

import com.ppjk.taskflow_api.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

@Component
@Slf4j
public class JwtUtils {

    // Mock issuer — mirrors the format Keycloak would use
    private static final String MOCK_ISSUER = "http://localhost:8080/realms/taskflow";
    private static final String PREFERRED_USERNAME = "preferred_username";
    private static final String EMAIL = "email";
    private static final String REALM_ACCESS = "realm_access";
    private static final String ROLES = "roles";
    private static final String TOKEN_TYPE = "token_type";
    private static final String REFRESH = "refresh";

    @Getter
    private final SecretKey signingKey;
    private final long accessTokenExpiryMs;
    private final long refreshTokenExpiryMs;

    public JwtUtils(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.access-token-expiry-ms}") long accessTokenExpiryMs,
            @Value("${app.jwt.refresh-token-expiry-ms}") long refreshTokenExpiryMs
    ) {
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessTokenExpiryMs = accessTokenExpiryMs;
        this.refreshTokenExpiryMs = refreshTokenExpiryMs;
    }

    /**
     * Builds a JWT whose claim structure mirrors a real Keycloak access token:
     * {
     *   "sub": "<userId>",
     *   "iss": "http://localhost:8080/realms/taskflow",
     *   "preferred_username": "alice",
     *   "email": "alice@example.com",
     *   "realm_access": { "roles": ["USER"] }   ← same path KeycloakJwtConverter reads
     * }
     */
    public String generateAccessToken(User user) {
        Instant now = Instant.now();
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .subject(user.getId())
                .issuer(MOCK_ISSUER)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(accessTokenExpiryMs)))
                // Keycloak-style claims
                .claim(PREFERRED_USERNAME, user.getUsername())
                .claim(EMAIL, user.getEmail())
                // realm_access.roles — exactly what KeycloakJwtConverter reads
                .claim(REALM_ACCESS, Map.of(ROLES, user.getRoles()))
                .signWith(signingKey)
                .compact();
    }

    public String generateRefreshToken(User user) {
        Instant now = Instant.now();
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .subject(user.getId())
                .issuer(MOCK_ISSUER)
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(refreshTokenExpiryMs)))
                .claim(TOKEN_TYPE, REFRESH)
                .signWith(signingKey)
                .compact();
    }

    public Claims parseToken(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isRefreshToken(String token) {
        try {
            Claims claims = parseToken(token);
            return REFRESH.equals(claims.get(TOKEN_TYPE, String.class));
        } catch (Exception e) {
            return false;
        }
    }

}
