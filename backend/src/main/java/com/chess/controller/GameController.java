package com.chess.controller;

import com.chess.dto.GameResponse;
import com.chess.dto.GameSaveRequest;
import com.chess.entity.User;
import com.chess.model.*;
import com.chess.service.AuthService;
import com.chess.service.GameService;


import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.chess.exception.UserException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/game")
public class GameController {

    private static final Logger log = LogManager.getLogger(GameController.class);
    @Autowired
    private GameService gameService;

    @Autowired
    private AuthService authService;

    @PostMapping("/new")
    public ResponseEntity<GameResponse> createNewGame(
            @CookieValue(name = "auth_token", required = false) String token,
            @RequestBody GameSaveRequest gameRequest) {
                
        try {
            User user = authService.getCurrentUser(token).orElseThrow(() -> new UserException("User not found"));

            log.info("User fetched: {}, {}", user, gameRequest);

            GameResponse gameResponse = gameService.createNewGame(user, gameRequest);

            return ResponseEntity.ok(gameResponse);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{gameId}/state")
    public ResponseEntity<GameStateResponse> getGameState(@PathVariable String gameId) {
        try {
            GameStateResponse state = gameService.getGameState(gameId);
            return ResponseEntity.ok(state);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{gameId}/move")
    public ResponseEntity<MoveResponse> makeMove(
            @PathVariable String gameId,
            @RequestBody MoveRequest moveRequest) {
        try {
            MoveResponse response = gameService.makePlayerMove(gameId, moveRequest);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{gameId}/legal-moves")
    public ResponseEntity<List<Move>> getLegalMoves(@PathVariable String gameId) {
        try {
            List<Move> moves = gameService.getLegalMoves(gameId);
            return ResponseEntity.ok(moves);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{gameId}")
    public ResponseEntity<Void> deleteGame(@PathVariable String gameId) {
        gameService.deleteGame(gameId);
        return ResponseEntity.ok().build();
    }
}
