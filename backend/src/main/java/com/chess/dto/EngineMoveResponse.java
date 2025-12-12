package com.chess.dto;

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
public class EngineMoveResponse {

    private Move bestMove; // e.g., "e2e4"

    private List<String> pv; // Principal variation

    private Double eval; // Position evaluation (-1 to 1)

    private List<RootMoveSummary> rootSummary; // Summary of root-level moves

    private Long elapsedMs; // Time taken

    private String treeId; // Optional tree ID for later reference

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RootMoveSummary {
        private String move;
        private int visits;
        private double winRate;
        private double avgScore;
        private List<String> tags; // e.g., ["center", "development"]
    }
}
