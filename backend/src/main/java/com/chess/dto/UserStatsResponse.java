package com.chess.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserStatsResponse {

    private int gamesPlayed;
    private int gamesWon;
    private int gamesLost;
    private int gamesDraw;

    private double winRate;

    private int trainingProgress;

    private RecentPerformance recentPerformance;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentPerformance {
        private int last10Wins;
        private int last10Losses;
        private int last10Draws;
        private double last10WinRate;
    }
}
