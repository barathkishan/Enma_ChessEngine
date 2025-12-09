package com.chess.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GameSaveRequest {

//    @NotBlank(message = "PGN is required")
    private String pgn;

//    @NotBlank(message = "Result is required")
    private String result; // "white", "black", "draw"

    private String resultReason; // "checkmate", "resignation", "timeout", etc.

    @Valid
    private EngineConfig engineConfig;

    private Integer timeControlMinutes;
    private Integer timeControlIncrement;

    private String playerColor; // "white" or "black"

    private String annotations; // JSON annotations if any
}
