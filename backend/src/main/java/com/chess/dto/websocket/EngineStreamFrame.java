package com.chess.dto.websocket;

import com.chess.dto.EngineMoveResponse;
import com.chess.model.Move;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EngineStreamFrame {

    private String requestId;
    private String type; // "frame", "done", "error", "cancelled"

    private List<EngineMoveResponse.RootMoveSummary> rootSummary;
    private String bestSoFar;

    private NodeUpdate nodeUpdate;

    // Final result (only in "done" frame)
    private Move bestMove;
    private List<String> pv;
    private Double eval;
    private Long elapsedMs;

    // Error info (only in "error" frame)
    private String errorMessage;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NodeUpdate {
        private String path; // e.g., "0.2.1"
        private int visits;
        private double winRate;
        private String fen;
        private List<String> tags;
    }
}
