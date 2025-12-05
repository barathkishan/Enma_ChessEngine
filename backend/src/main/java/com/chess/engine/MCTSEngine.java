package com.chess.engine;

import com.chess.model.Move;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.util.*;

/**
 * Monte Carlo Tree Search implementation for chess
 */
public class MCTSEngine {

    private static final double EXPLORATION_CONSTANT = Math.sqrt(2);
    private static final int DEFAULT_SIMULATIONS = 1000;

    private final int simulationCount;
    private final Random random;

    public MCTSEngine() {
        this(DEFAULT_SIMULATIONS);
    }

    public MCTSEngine(int simulationCount) {
        this.simulationCount = simulationCount;
        this.random = new Random();
    }

    /**
     * Find the best move using MCTS
     */
    public Move findBestMove(Board board) {
        if (board.getLegalMoves().isEmpty()) {
            return null;
        }

        MCTSNode root = new MCTSNode(null, null);

        // Run simulations
        for (int i = 0; i < simulationCount; i++) {
            Board boardCopy = new Board(board);
            MCTSNode selectedNode = select(root, boardCopy);
            MCTSNode expandedNode = expand(selectedNode, boardCopy);
            double result = simulate(boardCopy);
            backpropagate(expandedNode, result);
        }

        // Return move with highest visit count
        return root.children.stream()
                .max(Comparator.comparingInt(n -> n.visits))
                .map(n -> n.move)
                .orElse(null);
    }

    /**
     * Selection phase: traverse tree using UCB1
     */
    private MCTSNode select(MCTSNode node, Board board) {
        while (!node.children.isEmpty()) {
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

    /**
     * UCB1 formula: win_rate + C * sqrt(ln(parent_visits) / child_visits)
     */
    private double ucb1(MCTSNode node, int parentVisits) {
        if (node.visits == 0) {
            return Double.MAX_VALUE; // Prioritize unvisited nodes
        }

        double exploitation = node.wins / (double) node.visits;
        double exploration = EXPLORATION_CONSTANT * Math.sqrt(Math.log(parentVisits) / node.visits);

        return exploitation + exploration;
    }

    /**
     * Expansion phase: add all legal moves as children
     */
    private MCTSNode expand(MCTSNode node, Board board) {
        List<Move> legalMoves = board.getLegalMoves();

        if (legalMoves.isEmpty()) {
            return node; // Terminal node
        }

        // If not yet expanded, create children for all legal moves
        if (node.children.isEmpty() && node.visits > 0) {
            for (Move move : legalMoves) {
                node.children.add(new MCTSNode(move, node));
            }
        }

        // Select a random unvisited child, or return current node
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

    /**
     * Simulation phase: random playout until game end
     */
    private double simulate(Board board) {
        int maxDepth = 200; // Prevent infinite games
        int depth = 0;

        while (board.getGameStatus() == com.chess.model.GameStatus.ONGOING && depth < maxDepth) {
            List<Move> moves = board.getLegalMoves();
            if (moves.isEmpty())
                break;

            Move randomMove = moves.get(random.nextInt(moves.size()));
            board.makeMove(randomMove);
            depth++;
        }

        // Evaluate final position
        return evaluatePosition(board);
    }

    /**
     * Simple position evaluation
     */
    private double evaluatePosition(Board board) {
        switch (board.getGameStatus()) {
            case CHECKMATE_WHITE_WINS:
                return board.isWhiteTurn() ? 0.0 : 1.0; // If white to move and checkmate, black won
            case CHECKMATE_BLACK_WINS:
                return board.isWhiteTurn() ? 1.0 : 0.0;
            case STALEMATE:
            case DRAW_BY_REPETITION:
            case DRAW_BY_FIFTY_MOVE:
            case DRAW_BY_INSUFFICIENT_MATERIAL:
                return 0.5;
            default:
                // Material-based evaluation
                double material = calculateMaterialBalance(board);
                // Normalize to [0, 1], where 0.5 is equal
                return 0.5 + (material / 40.0); // 40 = rough max material difference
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

        // Positive means white is ahead
        return board.isWhiteTurn() ? balance : -balance;
    }

    /**
     * Backpropagation phase: update node statistics
     */
    private void backpropagate(MCTSNode node, double result) {
        while (node != null) {
            node.visits++;
            node.wins += result;
            result = 1.0 - result; // Flip perspective for parent
            node = node.parent;
        }
    }

    /**
     * MCTS Tree Node
     */
    @Data
    @AllArgsConstructor
    static class MCTSNode {
        Move move;
        MCTSNode parent;
        List<MCTSNode> children;
        int visits;
        double wins;

        MCTSNode(Move move, MCTSNode parent) {
            this.move = move;
            this.parent = parent;
            this.children = new ArrayList<>();
            this.visits = 0;
            this.wins = 0.0;
        }
    }
}
