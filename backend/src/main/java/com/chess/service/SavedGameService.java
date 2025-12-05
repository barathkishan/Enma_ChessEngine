package com.chess.service;

import com.chess.dto.GameResponse;
import com.chess.dto.GameSaveRequest;
import com.chess.entity.SavedGame;
import com.chess.entity.User;
import com.chess.repository.SavedGameRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SavedGameService {

    private final SavedGameRepository savedGameRepository;

    @Transactional
    public GameResponse saveGame(User user, GameSaveRequest request) {
        SavedGame game = SavedGame.builder()
                .user(user)
                .pgn(request.getPgn())
                .result(request.getResult())
                .resultReason(request.getResultReason())
                .engineStyle(request.getEngineConfig() != null ? request.getEngineConfig().getStyle() : null)
                .engineRating(request.getEngineConfig() != null ? request.getEngineConfig().getRating() : null)
                .simulations(request.getEngineConfig() != null ? request.getEngineConfig().getSimulations() : null)
                .explorationConstant(
                        request.getEngineConfig() != null ? request.getEngineConfig().getExplorationConstant() : null)
                .timeControlMinutes(request.getTimeControlMinutes())
                .timeControlIncrement(request.getTimeControlIncrement())
                .playerColor(request.getPlayerColor())
                .annotations(request.getAnnotations())
                .build();

        game = savedGameRepository.save(game);

        // Update user stats
        updateUserStats(user, request.getResult(), request.getPlayerColor());

        log.info("Saved game {} for user {}", game.getId(), user.getEmail());

        return toGameResponse(game);
    }

    public GameResponse getGame(Long gameId) {
        SavedGame game = savedGameRepository.findById(gameId)
                .orElseThrow(() -> new IllegalArgumentException("Game not found: " + gameId));

        return toGameResponse(game);
    }

    public List<GameResponse> getUserGames(User user) {
        return savedGameRepository.findByUserOrderByPlayedAtDesc(user)
                .stream()
                .map(this::toGameResponse)
                .collect(Collectors.toList());
    }

    public List<GameResponse> getRecentUserGames(User user, int limit) {
        return savedGameRepository.findByUserOrderByPlayedAtDesc(user, PageRequest.of(0, limit))
                .stream()
                .map(this::toGameResponse)
                .collect(Collectors.toList());
    }

    private void updateUserStats(User user, String result, String playerColor) {
        user.setGamesPlayed(user.getGamesPlayed() + 1);

        boolean playerIsWhite = "white".equalsIgnoreCase(playerColor);
        boolean playerWon = (playerIsWhite && "white".equalsIgnoreCase(result)) ||
                (!playerIsWhite && "black".equalsIgnoreCase(result));
        boolean isDraw = "draw".equalsIgnoreCase(result);

        if (playerWon) {
            user.setGamesWon(user.getGamesWon() + 1);
        } else if (isDraw) {
            user.setGamesDraw(user.getGamesDraw() + 1);
        } else {
            user.setGamesLost(user.getGamesLost() + 1);
        }
    }

    private GameResponse toGameResponse(SavedGame game) {
        return GameResponse.builder()
                .id(game.getId())
                .pgn(game.getPgn())
                .result(game.getResult())
                .resultReason(game.getResultReason())
                .engineStyle(game.getEngineStyle())
                .engineRating(game.getEngineRating())
                .timeControlMinutes(game.getTimeControlMinutes())
                .timeControlIncrement(game.getTimeControlIncrement())
                .playerColor(game.getPlayerColor())
                .annotations(game.getAnnotations())
                .playedAt(game.getPlayedAt())
                .build();
    }
}
