package com.chess.controller;

import com.chess.dto.GameResponse;
import com.chess.dto.GameSaveRequest;
import com.chess.entity.User;
import com.chess.service.SavedGameService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/game")
@RequiredArgsConstructor
public class SavedGameController {

    private final SavedGameService savedGameService;

    @PostMapping("/save")
    public ResponseEntity<GameResponse> saveGame(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody GameSaveRequest request) {
        try {
            if (user == null) {
                return ResponseEntity.status(401).build();
            }

            GameResponse response = savedGameService.saveGame(user, request);
            log.info("Game saved for user: {}", user.getEmail());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Failed to save game", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<GameResponse> getGame(@PathVariable Long id) {
        try {
            GameResponse response = savedGameService.getGame(id);
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Failed to get game", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/my-games")
    public ResponseEntity<List<GameResponse>> getMyGames(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "10") int limit) {
        try {
            if (user == null) {
                return ResponseEntity.status(401).build();
            }

            List<GameResponse> games = savedGameService.getRecentUserGames(user, limit);
            return ResponseEntity.ok(games);

        } catch (Exception e) {
            log.error("Failed to get user games", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
