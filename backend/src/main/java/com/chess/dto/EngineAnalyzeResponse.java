package com.chess.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EngineAnalyzeResponse {

    private List<AnnotatedMove> moves;

    private String summary; // Overall game summary

    private Double accuracy; // Move accuracy percentage

    private Long elapsedMs;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnnotatedMove {
        private int moveNumber;
        private String move; // SAN notation
        private String fen; // Position after move
        private Double eval; // Position evaluation
        private Double evalChange; // Change from previous position
        private String classification; // "brilliant", "great", "best", "good", "inaccuracy", "mistake", "blunder"
        private String bestMove; // What the engine suggests
        private List<String> variations; // Alternative lines
        private String comment; // Human-readable explanation
        private List<String> tags; // Move tags
    }
}
