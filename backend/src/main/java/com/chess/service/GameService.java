package com.chess.service;

import com.chess.engine.Board;
import com.chess.engine.MCTSEngine;
import com.chess.model.*;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class GameService {

    private final Map<String, GameState> activeGames = new ConcurrentHashMap<>();
    private final MCTSEngine mctsEngine = new MCTSEngine(1000);

    public String createNewGame() {
        String gameId = UUID.randomUUID().toString();
        GameState gameState = new GameState();
        gameState.setGameId(gameId);
        gameState.setBoard(new Board());

        activeGames.put(gameId, gameState);
        return gameId;
    }

    public GameStateResponse getGameState(String gameId) {
        GameState game = activeGames.get(gameId);
        if (game == null) {
            throw new IllegalArgumentException("Game not found: " + gameId);
        }

        Board board = game.getBoard();
        return GameStateResponse.builder()
                .gameId(gameId)
                .fen(board.toFen())
                .status(board.getGameStatus())
                .turn(board.isWhiteTurn() ? "white" : "black")
                .isCheck(board.isInCheck(board.isWhiteTurn()))
                .legalMoves(board.getLegalMoves())
                .moveHistory(board.getMoveHistory())
                .build();
    }

    public MoveResponse makePlayerMove(String gameId, MoveRequest moveRequest) {
        GameState game = activeGames.get(gameId);
        if (game == null) {
            throw new IllegalArgumentException("Game not found: " + gameId);
        }

        Board board = game.getBoard();

        // Validate and make player move
        Move playerMove = new Move(moveRequest.getFrom(), moveRequest.getTo(), moveRequest.getPromotion());

        if (!board.getLegalMoves().contains(playerMove)) {
            throw new IllegalArgumentException("Illegal move: " + playerMove);
        }

        board.makeMove(playerMove);

        // Check game status after player move
        if (board.getGameStatus() != GameStatus.ONGOING) {
            return buildMoveResponse(board, null);
        }

        // Engine makes a move
        Move engineMove = mctsEngine.findBestMove(board);
        if (engineMove != null) {
            board.makeMove(engineMove);
        }

        return buildMoveResponse(board, engineMove);
    }

    private MoveResponse buildMoveResponse(Board board, Move engineMove) {
        return MoveResponse.builder()
                .engineMove(engineMove)
                .boardState(board.toFen())
                .gameStatus(board.getGameStatus())
                .isCheck(board.isInCheck(board.isWhiteTurn()))
                .turn(board.isWhiteTurn() ? "white" : "black")
                .build();
    }

    public List<Move> getLegalMoves(String gameId) {
        GameState game = activeGames.get(gameId);
        if (game == null) {
            throw new IllegalArgumentException("Game not found: " + gameId);
        }

        return game.getBoard().getLegalMoves();
    }

    public void deleteGame(String gameId) {
        activeGames.remove(gameId);
    }

    // Internal game state holder
    private static class GameState {
        private String gameId;
        private Board board;

        public String getGameId() {
            return gameId;
        }

        public void setGameId(String gameId) {
            this.gameId = gameId;
        }

        public Board getBoard() {
            return board;
        }

        public void setBoard(Board board) {
            this.board = board;
        }
    }
}
