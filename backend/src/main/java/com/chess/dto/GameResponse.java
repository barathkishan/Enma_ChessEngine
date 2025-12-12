package com.chess.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GameResponse {

    private String id;
    private String pgn;
    private String result;
    private String resultReason;
    private String engineStyle;
    private Integer engineRating;
    private Integer timeControlMinutes;
    private Integer timeControlIncrement;
    private String playerColor;
    private String annotations;
    private LocalDateTime playedAt;
}
