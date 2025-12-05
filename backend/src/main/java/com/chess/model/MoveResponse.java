package com.chess.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MoveResponse {
    private Move engineMove;
    private String boardState; // FEN string
    private GameStatus gameStatus;
    private Boolean isCheck;
    private String turn; // "white" or "black"
}
