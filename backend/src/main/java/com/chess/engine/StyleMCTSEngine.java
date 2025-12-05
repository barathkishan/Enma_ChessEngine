package com.chess.engine;

import com.chess.dto.EngineConfig;
import com.chess.dto.EngineMoveResponse;
import com.chess.model.Move;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.*;

/**
 * Style-controllable Monte Carlo Tree Search Chess Engine
 * Supports different playing styles: aggressive, solid, positional, training
 */
public class StyleMCTSEngine {

    private final EngineConfig config;
    private final Random random;

    // Style parameters
    private final double explorationConstant;
    private final double randomness;
    private final int targetRating;
    private final String style;

    public StyleMCTSEngine(EngineConfig config) {
        this.config = config;
        this.random = new Random();
        this.explorationConstant = config.getExplorationConstant() != null ? config.getExplorationConstant() : 1.414;
        this.randomness = config.getRandomness() != null ? config.getRandomness() : 0.1;
        this.targetRating = config.getRating() != null ? config.getRating() : 1500;
        this.style = config.getStyle() != null ? config.getStyle() : "solid";
    }

    @Data
    @Builder
    @AllArgsConstructor
    public static class SearchResult {
        private Move bestMove;
        private List<String> pv;
        private double eval;
        private List<EngineMoveResponse.RootMoveSummary> rootSummary;
    }

    public SearchResult search(Board board) {
        // Scale simulations based on rating (linear interpolation)
        // 400 rating -> 100 simulations
        // 3000 rating -> config.getSimulations() (default 5000)
        int maxSimulations = config.getSimulations() != null ? config.getSimulations() : 5000;
        int scaledSimulations = Math.max(100, (int) (maxSimulations * (targetRating / 3000.0)));

        int simulations = Math.min(scaledSimulations, maxSimulations);
        long maxTimeMs = config.getMaxTimeMs() != null ? config.getMaxTimeMs() : 2000;

        if (board.getLegalMoves().isEmpty()) {
            return SearchResult.builder()
                    .bestMove(null)
                    .pv(Collections.emptyList())
                    .eval(0.0)
                    .rootSummary(Collections.emptyList())
                    .build();
        }

        MCTSNode root = new MCTSNode(null, null);
        long startTime = System.currentTimeMillis();
        int completedSimulations = 0;

        while (completedSimulations < simulations &&
                (System.currentTimeMillis() - startTime) < maxTimeMs) {

            Board boardCopy = new Board(board);
            MCTSNode selectedNode = select(root, boardCopy);
            MCTSNode expandedNode = expand(selectedNode, boardCopy);
            double result = simulate(boardCopy);
            backpropagate(expandedNode, result);
            completedSimulations++;
        }

        // Apply rating-based move selection
        Move bestMove = selectMoveByRating(root, board);

        // Build PV (principal variation)
        List<String> pv = extractPV(root, board);

        // Calculate evaluation
        double eval = calculateEval(root);

        // Build root summary
        List<EngineMoveResponse.RootMoveSummary> rootSummary = buildRootSummary(root, board);

        return SearchResult.builder()
                .bestMove(bestMove)
                .pv(pv)
                .eval(eval)
                .rootSummary(rootSummary)
                .build();
    }

    private MCTSNode select(MCTSNode node, Board board) {
        while (!node.children.isEmpty() && !board.getLegalMoves().isEmpty()) {
            node = selectBestChild(node);
            if (node.move != null) {
                board.makeMove(node.move);
            }
        }
        return node;
    }

    private MCTSNode selectBestChild(MCTSNode node) {
        return node.children.stream()
                .max(Comparator.comparingDouble(child -> ucb1(child, node.visits)))
                .orElse(node.children.get(0));
    }

    private double ucb1(MCTSNode node, int parentVisits) {
        if (node.visits == 0) {
            return Double.MAX_VALUE;
        }

        double exploitation = node.wins / (double) node.visits;
        double exploration = explorationConstant * Math.sqrt(Math.log(parentVisits) / node.visits);

        // Apply style bonus
        double styleBonus = calculateStyleBonus(node);

        return exploitation + exploration + styleBonus;
    }

    private double calculateStyleBonus(MCTSNode node) {
        if (node.move == null)
            return 0;

        double bonus = 0;

        switch (style) {
            case "aggressive" -> {
                // Prefer captures and checks
                if (node.move.isCapture())
                    bonus += 0.05;
                if (node.tags.contains("check"))
                    bonus += 0.08;
                if (node.tags.contains("king_attack"))
                    bonus += 0.1;
            }
            case "positional" -> {
                // Prefer center control and piece development
                if (node.tags.contains("center"))
                    bonus += 0.06;
                if (node.tags.contains("development"))
                    bonus += 0.05;
                if (node.tags.contains("pawn_structure"))
                    bonus += 0.04;
            }
            case "solid" -> {
                // Prefer safe, defensive moves
                if (node.tags.contains("defense"))
                    bonus += 0.05;
                if (node.tags.contains("castling"))
                    bonus += 0.08;
                if (!node.move.isCapture())
                    bonus += 0.02;
            }
            case "training" -> {
                // Intentionally weaker - add noise
                bonus += (random.nextDouble() - 0.5) * 0.15;
            }
        }

        return bonus;
    }

    private MCTSNode expand(MCTSNode node, Board board) {
        List<Move> legalMoves = board.getLegalMoves();

        if (legalMoves.isEmpty()) {
            return node;
        }

        if (node.children.isEmpty() && node.visits > 0) {
            for (Move move : legalMoves) {
                MCTSNode child = new MCTSNode(move, node);
                child.tags = generateMoveTags(move, board);
                node.children.add(child);
            }
        }

        List<MCTSNode> unvisited = node.children.stream()
                .filter(child -> child.visits == 0)
                .toList();

        if (!unvisited.isEmpty()) {
            MCTSNode child = unvisited.get(random.nextInt(unvisited.size()));
            board.makeMove(child.move);
            return child;
        }

        return node;
    }

    private double simulate(Board board) {
        int maxDepth = 100;
        int depth = 0;
        boolean isWhiteToMove = board.isWhiteTurn();

        while (board.getGameStatus() == com.chess.model.GameStatus.ONGOING && depth < maxDepth) {
            List<Move> moves = board.getLegalMoves();
            if (moves.isEmpty())
                break;

            // Style-influenced rollout
            Move selectedMove = selectRolloutMove(moves, board);
            board.makeMove(selectedMove);
            depth++;
        }

        return evaluatePosition(board, isWhiteToMove);
    }

    private Move selectRolloutMove(List<Move> moves, Board board) {
        if (random.nextDouble() < randomness) {
            // Random move for exploration
            return moves.get(random.nextInt(moves.size()));
        }

        // Simple heuristic selection based on style
        return switch (style) {
            case "aggressive" -> selectAggressiveMove(moves);
            case "positional" -> selectPositionalMove(moves, board);
            case "training" -> moves.get(random.nextInt(moves.size()));
            default -> selectSolidMove(moves);
        };
    }

    private Move selectAggressiveMove(List<Move> moves) {
        // Prefer captures
        List<Move> captures = moves.stream().filter(Move::isCapture).toList();
        if (!captures.isEmpty()) {
            return captures.get(random.nextInt(captures.size()));
        }
        return moves.get(random.nextInt(moves.size()));
    }

    private Move selectPositionalMove(List<Move> moves, Board board) {
        // Prefer center squares
        List<Move> centerMoves = moves.stream()
                .filter(m -> isCenterSquare(m.getTo()))
                .toList();
        if (!centerMoves.isEmpty()) {
            return centerMoves.get(random.nextInt(centerMoves.size()));
        }
        return moves.get(random.nextInt(moves.size()));
    }

    private Move selectSolidMove(List<Move> moves) {
        // Prefer non-captures (less aggressive)
        List<Move> nonCaptures = moves.stream()
                .filter(m -> !m.isCapture())
                .toList();
        if (!nonCaptures.isEmpty() && random.nextDouble() > 0.3) {
            return nonCaptures.get(random.nextInt(nonCaptures.size()));
        }
        return moves.get(random.nextInt(moves.size()));
    }

    private boolean isCenterSquare(String square) {
        if (square == null || square.length() < 2)
            return false;
        char file = square.charAt(0);
        char rank = square.charAt(1);
        return (file >= 'd' && file <= 'e') && (rank >= '4' && rank <= '5');
    }

    private void backpropagate(MCTSNode node, double result) {
        while (node != null) {
            node.visits++;
            node.wins += result;
            result = 1.0 - result;
            node = node.parent;
        }
    }

    private double evaluatePosition(Board board, boolean wasWhiteToMove) {
        switch (board.getGameStatus()) {
            case CHECKMATE_WHITE_WINS -> {
                return wasWhiteToMove ? 1.0 : 0.0;
            }
            case CHECKMATE_BLACK_WINS -> {
                return wasWhiteToMove ? 0.0 : 1.0;
            }
            case STALEMATE, DRAW_BY_REPETITION, DRAW_BY_FIFTY_MOVE, DRAW_BY_INSUFFICIENT_MATERIAL -> {
                return 0.5;
            }
            default -> {
                double material = calculateMaterialBalance(board);
                double eval = 0.5 + (material / 40.0);
                return wasWhiteToMove ? eval : (1.0 - eval);
            }
        }
    }

    private double calculateMaterialBalance(Board board) {
        Map<Character, Integer> pieceValues = Map.of(
                'P', 1, 'N', 3, 'B', 3, 'R', 5, 'Q', 9,
                'p', -1, 'n', -3, 'b', -3, 'r', -5, 'q', -9);

        double balance = 0;
        char[][] boardArray = board.getBoard();

        for (int rank = 0; rank < 8; rank++) {
            for (int file = 0; file < 8; file++) {
                char piece = boardArray[rank][file];
                balance += pieceValues.getOrDefault(piece, 0);
            }
        }

        return balance;
    }

    private Move selectMoveByRating(MCTSNode root, Board board) {
        if (root.children.isEmpty()) {
            List<Move> moves = board.getLegalMoves();
            return moves.isEmpty() ? null : moves.get(random.nextInt(moves.size()));
        }

        // Sort children by visit count (strength)
        List<MCTSNode> sortedChildren = root.children.stream()
                .sorted((a, b) -> Integer.compare(b.visits, a.visits))
                .toList();

        // Apply rating-based selection
        // Lower rating = select from weaker moves more often
        double ratingFactor = (targetRating - 400) / 2600.0; // Normalize to 0-1
        int selectionIndex = 0;

        if ("training".equals(style)) {
            // Training mode: more variation based on rating
            double variance = 1.0 - ratingFactor;
            int maxIndex = Math.min((int) (sortedChildren.size() * (1.0 - ratingFactor * 0.7)),
                    sortedChildren.size() - 1);
            selectionIndex = random.nextInt(maxIndex + 1);
        } else {
            // Regular play: slight variation
            if (random.nextDouble() > ratingFactor && sortedChildren.size() > 1) {
                selectionIndex = random.nextInt(Math.min(3, sortedChildren.size()));
            }
        }

        return sortedChildren.get(selectionIndex).move;
    }

    private List<String> extractPV(MCTSNode root, Board originalBoard) {
        List<String> pv = new ArrayList<>();
        MCTSNode node = root;
        Board board = new Board(originalBoard);

        while (!node.children.isEmpty() && pv.size() < 10) {
            MCTSNode best = node.children.stream()
                    .max(Comparator.comparingInt(n -> n.visits))
                    .orElse(null);

            if (best == null || best.move == null)
                break;

            pv.add(best.move.toUci());
            board.makeMove(best.move);
            node = best;
        }

        return pv;
    }

    private double calculateEval(MCTSNode root) {
        if (root.visits == 0)
            return 0.0;

        // Convert win rate to centipawn-like evaluation
        double winRate = root.wins / (double) root.visits;
        // Transform to roughly -1 to 1 scale
        return (winRate - 0.5) * 2;
    }

    private List<EngineMoveResponse.RootMoveSummary> buildRootSummary(MCTSNode root, Board board) {
        return root.children.stream()
                .sorted((a, b) -> Integer.compare(b.visits, a.visits))
                .limit(10)
                .map(child -> EngineMoveResponse.RootMoveSummary.builder()
                        .move(child.move.toUci())
                        .visits(child.visits)
                        .winRate(child.visits > 0 ? child.wins / (double) child.visits : 0)
                        .avgScore(child.visits > 0 ? (child.wins / child.visits - 0.5) * 2 : 0)
                        .tags(child.tags)
                        .build())
                .toList();
    }

    private List<String> generateMoveTags(Move move, Board board) {
        List<String> tags = new ArrayList<>();

        if (move.isCapture())
            tags.add("capture");
        if (move.isCastling())
            tags.add("castling");
        if (move.isPromotion())
            tags.add("promotion");

        String to = move.getTo();
        if (isCenterSquare(to))
            tags.add("center");

        // Check if move develops a piece from starting position
        String from = move.getFrom();
        if (from != null && (from.charAt(1) == '1' || from.charAt(1) == '8')) {
            char piece = board.getPieceAt(from);
            if (piece != 'P' && piece != 'p' && piece != 'K' && piece != 'k') {
                tags.add("development");
            }
        }

        return tags;
    }

    @Data
    static class MCTSNode {
        Move move;
        MCTSNode parent;
        List<MCTSNode> children;
        int visits;
        double wins;
        List<String> tags;

        MCTSNode(Move move, MCTSNode parent) {
            this.move = move;
            this.parent = parent;
            this.children = new ArrayList<>();
            this.visits = 0;
            this.wins = 0.0;
            this.tags = new ArrayList<>();
        }
    }
}
