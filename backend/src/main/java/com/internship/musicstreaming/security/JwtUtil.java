package com.internship.musicstreaming.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtil {

    // Secret key used to sign the JWT
    // In real projects, keep this in env variables
    private final SecretKey key =
            Keys.hmacShaKeyFor("my-super-secret-key-for-music-streaming-app".getBytes());

    // Token validity: 24 hours
    private final long EXPIRATION_TIME = 24 * 60 * 60 * 1000;

    /**
     * Generate JWT token using user's email
     */
    public String generateToken(String email) {
        return Jwts.builder()
                .subject(email) // store email inside token
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(key)
                .compact();
    }

    /**
     * Extract email from JWT token
     */
    public String extractEmail(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }
}