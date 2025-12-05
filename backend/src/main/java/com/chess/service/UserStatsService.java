package com.chess.service;

import com.chess.dto.UserStatsResponse;
import com.chess.dto.UserStatsUpdateRequest;
import com.chess.entity.User;
import com.chess.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserStatsService {

    private final UserRepository userRepository;

    public UserStatsResponse getUserStats(User user) {
        int totalGames = user.getGamesPlayed();
        double winRate = totalGames > 0 ? (double) user.getGamesWon() / totalGames * 100 : 0.0;

        return UserStatsResponse.builder()
                .gamesPlayed(user.getGamesPlayed())
                .gamesWon(user.getGamesWon())
                .gamesLost(user.getGamesLost())
                .gamesDraw(user.getGamesDraw())
                .winRate(winRate)
                .trainingProgress(user.getTrainingProgress())
                .recentPerformance(calculateRecentPerformance(user))
                .build();
    }

    @Transactional
    public UserStatsResponse updateStats(User user, UserStatsUpdateRequest request) {
        if (request.getTrainingProgress() != null) {
            user.setTrainingProgress(request.getTrainingProgress());
        }

        userRepository.save(user);
        log.info("Updated stats for user: {}", user.getEmail());

        return getUserStats(user);
    }

    private UserStatsResponse.RecentPerformance calculateRecentPerformance(User user) {
        // For now, use overall stats as recent performance
        // In a full implementation, we'd track the last 10 games separately
        int total = user.getGamesPlayed();
        int recentGames = Math.min(10, total);

        if (recentGames == 0) {
            return UserStatsResponse.RecentPerformance.builder()
                    .last10Wins(0)
                    .last10Losses(0)
                    .last10Draws(0)
                    .last10WinRate(0.0)
                    .build();
        }

        double ratio = (double) recentGames / total;
        int wins = (int) (user.getGamesWon() * ratio);
        int losses = (int) (user.getGamesLost() * ratio);
        int draws = recentGames - wins - losses;

        return UserStatsResponse.RecentPerformance.builder()
                .last10Wins(wins)
                .last10Losses(losses)
                .last10Draws(draws)
                .last10WinRate(recentGames > 0 ? (double) wins / recentGames * 100 : 0.0)
                .build();
    }
}
