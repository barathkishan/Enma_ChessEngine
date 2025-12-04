package com.chess.controller;

import com.chess.dto.UserStatsResponse;
import com.chess.dto.UserStatsUpdateRequest;
import com.chess.entity.User;
import com.chess.service.UserStatsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserStatsService userStatsService;

    @GetMapping("/stats")
    public ResponseEntity<UserStatsResponse> getUserStats(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(401).build();
        }

        UserStatsResponse stats = userStatsService.getUserStats(user);
        return ResponseEntity.ok(stats);
    }

    @PostMapping("/stats")
    public ResponseEntity<UserStatsResponse> updateStats(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody UserStatsUpdateRequest request) {
        if (user == null) {
            return ResponseEntity.status(401).build();
        }

        UserStatsResponse stats = userStatsService.updateStats(user, request);
        log.info("Updated stats for user: {}", user.getEmail());
        return ResponseEntity.ok(stats);
    }
}
