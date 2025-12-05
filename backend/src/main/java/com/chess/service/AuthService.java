package com.chess.service;

import com.chess.dto.AuthResponse;
import com.chess.dto.GoogleAuthRequest;
import com.chess.entity.User;
import com.chess.repository.UserRepository;
import com.chess.security.JwtTokenProvider;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final JwtTokenProvider tokenProvider;

    @Value("${google.client.id}")
    private String googleClientId;

    public AuthResponse authenticateWithGoogle(GoogleAuthRequest request, HttpServletResponse response) {
        try {
            GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(
                    new NetHttpTransport(), GsonFactory.getDefaultInstance())
                    .setAudience(Collections.singletonList(googleClientId))
                    .build();

            GoogleIdToken idToken = verifier.verify(request.getCredential());

            if (idToken == null) {
                throw new RuntimeException("Invalid Google ID token");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();

            String googleId = payload.getSubject();
            String email = payload.getEmail();
            String name = (String) payload.get("name");
            String pictureUrl = (String) payload.get("picture");

            // Find or create user
            Optional<User> existingUser = userRepository.findByGoogleId(googleId);
            boolean isNewUser = existingUser.isEmpty();

            User user;
            if (isNewUser) {
                user = User.builder()
                        .googleId(googleId)
                        .email(email)
                        .name(name)
                        .pictureUrl(pictureUrl)
                        .build();
                user = userRepository.save(user);
                log.info("Created new user: {}", email);
            } else {
                user = existingUser.get();
                user.setName(name);
                user.setPictureUrl(pictureUrl);
                user = userRepository.save(user);
                log.info("User logged in: {}", email);
            }

            // Generate JWT token
            String token = tokenProvider.generateToken(user.getId(), user.getEmail());

            // Set HttpOnly cookie
            Cookie authCookie = new Cookie("auth_token", token);
            authCookie.setHttpOnly(true);
            authCookie.setSecure(true);
            authCookie.setPath("/");
            authCookie.setMaxAge(86400); // 24 hours
            response.addCookie(authCookie);

            return AuthResponse.builder()
                    .userId(user.getId())
                    .email(user.getEmail())
                    .name(user.getName())
                    .pictureUrl(user.getPictureUrl())
                    .token(token)
                    .isNewUser(isNewUser)
                    .build();

        } catch (Exception e) {
            log.error("Google authentication failed", e);
            throw new RuntimeException("Authentication failed: " + e.getMessage());
        }
    }

    public void logout(HttpServletResponse response) {
        Cookie authCookie = new Cookie("auth_token", null);
        authCookie.setHttpOnly(true);
        authCookie.setSecure(true);
        authCookie.setPath("/");
        authCookie.setMaxAge(0);
        response.addCookie(authCookie);
    }

    public Optional<User> getCurrentUser(String token) {
        if (token == null || !tokenProvider.validateToken(token)) {
            return Optional.empty();
        }

        Long userId = tokenProvider.getUserIdFromToken(token);
        return userRepository.findById(userId);
    }
}
