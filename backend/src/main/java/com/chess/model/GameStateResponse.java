package com.chess.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GameStateResponse {
    private String gameId;
    private String fen;
    private GameStatus status;
    private String turn;
    private Boolean isCheck;
    private List<Move> legalMoves;
    private List<Move> moveHistory;
}
