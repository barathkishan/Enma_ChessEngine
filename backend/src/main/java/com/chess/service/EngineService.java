package com.chess.service;

import com.chess.dto.*;
import com.chess.engine.Board;
import com.chess.engine.StyleMCTSEngine;
import com.chess.model.Move;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class EngineService {

    private final Map<String, ConcurrentHashMap<String, CompletableFuture<Void>>> activeSearches = new ConcurrentHashMap<>();
    private final ExecutorService executorService = Executors.newFixedThreadPool(
            Runtime.getRuntime().availableProcessors());

    // Simple in-memory cache for FEN results
    private final Map<String, EngineMoveResponse> fenCache = new ConcurrentHashMap<>();
    private static final int CACHE_MAX_SIZE = 1000;

    public EngineMoveResponse findBestMove(EngineMoveRequest request) {
        long startTime = System.currentTimeMillis();

        EngineConfig config = request.getConfig() != null ? request.getConfig() : EngineConfig.defaults();

        // Check cache
        String cacheKey = generateCacheKey(request.getFen(), config);
        if (fenCache.containsKey(cacheKey)) {
            log.debug("Cache hit for FEN: {}", request.getFen().substring(0, Math.min(30, request.getFen().length())));
            return fenCache.get(cacheKey);
        }

        try {
            Board board = Board.fromFen(request.getFen());
            StyleMCTSEngine engine = new StyleMCTSEngine(config);

            StyleMCTSEngine.SearchResult result = engine.search(board);

            EngineMoveResponse response = EngineMoveResponse.builder()
                    .bestMove(result.getBestMove())
                    .pv(result.getPv())
                    .eval(result.getEval())
                    .rootSummary(result.getRootSummary())
                    .elapsedMs(System.currentTimeMillis() - startTime)
                    .treeId(UUID.randomUUID().toString())
                    .build();

            log.info("Move generated: {}", response);

            // Cache result
            cacheResult(cacheKey, response);

            return response;

        } catch (Exception e) {
            log.error("Engine search failed", e);
            throw new RuntimeException("Engine search failed: " + e.getMessage());
        }
    }

    public EngineAnalyzeResponse analyzeGame(EngineAnalyzeRequest request) {
        long startTime = System.currentTimeMillis();

        EngineConfig config = request.getConfig() != null ? request.getConfig() : EngineConfig.defaults();

        try {
            // Parse PGN and analyze each position
            List<EngineAnalyzeResponse.AnnotatedMove> annotatedMoves = new ArrayList<>();

            // ToDo: Implement PGN parsing
            // For now, return a placeholder response
            // Full PGN parsing would require a proper PGN parser
            String[] moves = parsePgnMoves(request.getPgn());
            Board board = new Board();

            double previousEval = 0.0;
            int totalMistakes = 0;
            int totalMoves = 0;

            for (int i = 0; i < moves.length; i++) {
                String moveStr = moves[i].trim();
                if (moveStr.isEmpty())
                    continue;

                // Get engine evaluation before move
                StyleMCTSEngine engine = new StyleMCTSEngine(config);
                StyleMCTSEngine.SearchResult searchResult = engine.search(board);
                double currentEval = searchResult.getEval();

                // Try to make the move
                Move move = board.parseSanMove(moveStr);
                if (move == null)
                    continue;

                String fenAfter = board.toFen();
                board.makeMove(move);

                double evalChange = currentEval - previousEval;
                String classification = classifyMove(evalChange, i % 2 == 0);

                if (classification.equals("mistake") || classification.equals("blunder")) {
                    totalMistakes++;
                }
                totalMoves++;

                annotatedMoves.add(EngineAnalyzeResponse.AnnotatedMove.builder()
                        .moveNumber((i / 2) + 1)
                        .move(moveStr)
                        .fen(fenAfter)
                        .eval(currentEval)
                        .evalChange(evalChange)
                        .classification(classification)
                        .bestMove(searchResult.getBestMove() != null ? searchResult.getBestMove().toSan() : null)
                        .comment(generateMoveComment(classification, moveStr))
                        .tags(generateMoveTags(move, board))
                        .build());

                previousEval = currentEval;
            }

            double accuracy = totalMoves > 0 ? (1.0 - (double) totalMistakes / totalMoves) * 100 : 100.0;

            return EngineAnalyzeResponse.builder()
                    .moves(annotatedMoves)
                    .summary(generateGameSummary(annotatedMoves))
                    .accuracy(accuracy)
                    .elapsedMs(System.currentTimeMillis() - startTime)
                    .build();

        } catch (Exception e) {
            log.error("Game analysis failed", e);
            throw new RuntimeException("Analysis failed: " + e.getMessage());
        }
    }

    public void cancelSearch(String sessionId, String requestId) {
        ConcurrentHashMap<String, CompletableFuture<Void>> sessionSearches = activeSearches.get(sessionId);
        if (sessionSearches != null) {
            CompletableFuture<Void> search = sessionSearches.remove(requestId);
            if (search != null) {
                search.cancel(true);
                log.info("Cancelled search: {} for session: {}", requestId, sessionId);
            }
        }
    }

    private String generateCacheKey(String fen, EngineConfig config) {
        return fen + "|" + config.getStyle() + "|" + config.getSimulations() + "|" + config.getExplorationConstant();
    }

    private void cacheResult(String key, EngineMoveResponse response) {
        if (fenCache.size() >= CACHE_MAX_SIZE) {
            // Simple eviction: remove first entry
            fenCache.keySet().stream().findFirst().ifPresent(fenCache::remove);
        }
        fenCache.put(key, response);
    }

    private String[] parsePgnMoves(String pgn) {
        // Simple PGN move extraction
        String cleaned = pgn.replaceAll("\\{[^}]*\\}", "") // Remove comments
                .replaceAll("\\([^)]*\\)", "") // Remove variations
                .replaceAll("\\d+\\.", "") // Remove move numbers
                .replaceAll("[+#!?]", "") // Remove annotations
                .replaceAll("1-0|0-1|1/2-1/2|\\*", ""); // Remove result
        return cleaned.trim().split("\\s+");
    }

    private String classifyMove(double evalChange, boolean isWhite) {
        double threshold = isWhite ? evalChange : -evalChange;

        if (threshold > 0.5)
            return "brilliant";
        if (threshold > 0.2)
            return "great";
        if (threshold > 0.05)
            return "best";
        if (threshold > -0.05)
            return "good";
        if (threshold > -0.15)
            return "inaccuracy";
        if (threshold > -0.3)
            return "mistake";
        return "blunder";
    }

    private String generateMoveComment(String classification, String move) {
        return switch (classification) {
            case "brilliant" -> "An excellent move that significantly improves the position!";
            case "great" -> "A strong move.";
            case "best" -> "The best move in this position.";
            case "good" -> "A reasonable move.";
            case "inaccuracy" -> "This move slightly weakens the position.";
            case "mistake" -> "A mistake that gives the opponent an advantage.";
            case "blunder" -> "A serious error that significantly worsens the position.";
            default -> "";
        };
    }

    private List<String> generateMoveTags(Move move, Board board) {
        List<String> tags = new ArrayList<>();

        if (move.isCapture())
            tags.add("capture");
        if (move.isPromotion())
            tags.add("promotion");
        if (move.isCastling())
            tags.add("castling");
        if (board.isInCheck(board.isWhiteTurn()))
            tags.add("check");

        return tags;
    }

    private String generateGameSummary(List<EngineAnalyzeResponse.AnnotatedMove> moves) {
        long brilliantCount = moves.stream().filter(m -> "brilliant".equals(m.getClassification())).count();
        long blunderCount = moves.stream().filter(m -> "blunder".equals(m.getClassification())).count();
        long mistakeCount = moves.stream().filter(m -> "mistake".equals(m.getClassification())).count();

        if (brilliantCount > 2 && blunderCount == 0) {
            return "An excellent game with strong play throughout!";
        } else if (blunderCount > 2) {
            return "A game with several critical errors that decided the outcome.";
        } else if (mistakeCount > 3) {
            return "An uneven game with several inaccuracies on both sides.";
        }
        return "A balanced game with typical play.";
    }
}
