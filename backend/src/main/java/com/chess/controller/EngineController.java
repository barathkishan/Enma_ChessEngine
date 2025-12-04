package com.chess.controller;

import com.chess.dto.*;
import com.chess.service.EngineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/engine")
@RequiredArgsConstructor
public class EngineController {

    private final EngineService engineService;

    @PostMapping("/move")
    public ResponseEntity<EngineMoveResponse> getMove(@Valid @RequestBody EngineMoveRequest request) {
        try {
            log.info("Engine move request for FEN: {}...",
                    request.getFen().substring(0, Math.min(30, request.getFen().length())));

            EngineMoveResponse response = engineService.findBestMove(request);

            log.info("Engine found move: {} in {}ms", response.getBestMove(), response.getElapsedMs());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Engine move request failed", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/analyze")
    public ResponseEntity<EngineAnalyzeResponse> analyzeGame(@Valid @RequestBody EngineAnalyzeRequest request) {
        try {
            log.info("Engine analyze request for PGN with {} characters",
                    request.getPgn() != null ? request.getPgn().length() : 0);

            EngineAnalyzeResponse response = engineService.analyzeGame(request);

            log.info("Analysis complete: {} moves analyzed in {}ms",
                    response.getMoves() != null ? response.getMoves().size() : 0,
                    response.getElapsedMs());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Engine analyze request failed", e);
            return ResponseEntity.internalServerError().build();
        }
    }
}
