package com.chess.engine;

import com.chess.model.Move;
import com.chess.model.GameStatus;
import lombok.Getter;

import java.util.*;

/**
 * Chess board representation using 8x8 array
 * Pieces: P,N,B,R,Q,K (white) / p,n,b,r,q,k (black) / . (empty)
 */
@Getter
public class Board {
    private char[][] board;
    private boolean whiteTurn;
    private String castlingRights; // KQkq format
    private String enPassantTarget; // e.g., "e3" or "-"
    private int halfMoveClock;
    private int fullMoveNumber;
    private List<Move> moveHistory;
    private List<String> positionHistory; // for repetition detection

    private static final String STARTING_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    public Board() {
        this.moveHistory = new ArrayList<>();
        this.positionHistory = new ArrayList<>();
        loadFromFen(STARTING_FEN);
    }

    public Board(String fen) {
        this.moveHistory = new ArrayList<>();
        this.positionHistory = new ArrayList<>();
        loadFromFen(fen);
    }

    // Deep copy constructor
    public Board(Board other) {
        this.board = new char[8][8];
        for (int i = 0; i < 8; i++) {
            System.arraycopy(other.board[i], 0, this.board[i], 0, 8);
        }
        this.whiteTurn = other.whiteTurn;
        this.castlingRights = other.castlingRights;
        this.enPassantTarget = other.enPassantTarget;
        this.halfMoveClock = other.halfMoveClock;
        this.fullMoveNumber = other.fullMoveNumber;
        this.moveHistory = new ArrayList<>(other.moveHistory);
        this.positionHistory = new ArrayList<>(other.positionHistory);
    }

    public void loadFromFen(String fen) {
        String[] parts = fen.split(" ");
        this.board = new char[8][8];

        // Parse board position
        String[] ranks = parts[0].split("/");
        for (int rank = 0; rank < 8; rank++) {
            int file = 0;
            for (char c : ranks[rank].toCharArray()) {
                if (Character.isDigit(c)) {
                    int empty = Character.getNumericValue(c);
                    for (int i = 0; i < empty; i++) {
                        board[rank][file++] = '.';
                    }
                } else {
                    board[rank][file++] = c;
                }
            }
        }

        this.whiteTurn = parts[1].equals("w");
        this.castlingRights = parts[2];
        this.enPassantTarget = parts[3];
        this.halfMoveClock = parts.length > 4 ? Integer.parseInt(parts[4]) : 0;
        this.fullMoveNumber = parts.length > 5 ? Integer.parseInt(parts[5]) : 1;

        positionHistory.add(toFen());
    }

    public String toFen() {
        StringBuilder fen = new StringBuilder();

        // Board position
        for (int rank = 0; rank < 8; rank++) {
            int emptyCount = 0;
            for (int file = 0; file < 8; file++) {
                char piece = board[rank][file];
                if (piece == '.') {
                    emptyCount++;
                } else {
                    if (emptyCount > 0) {
                        fen.append(emptyCount);
                        emptyCount = 0;
                    }
                    fen.append(piece);
                }
            }
            if (emptyCount > 0)
                fen.append(emptyCount);
            if (rank < 7)
                fen.append('/');
        }

        fen.append(' ').append(whiteTurn ? 'w' : 'b');
        fen.append(' ').append(castlingRights);
        fen.append(' ').append(enPassantTarget);
        fen.append(' ').append(halfMoveClock);
        fen.append(' ').append(fullMoveNumber);

        return fen.toString();
    }

    public List<Move> getLegalMoves() {
        List<Move> moves = new ArrayList<>();

        for (int rank = 0; rank < 8; rank++) {
            for (int file = 0; file < 8; file++) {
                char piece = board[rank][file];
                if (piece == '.' || isWhitePiece(piece) != whiteTurn)
                    continue;

                String from = toAlgebraic(rank, file);
                moves.addAll(getPieceMoves(rank, file, piece, from));
            }
        }

        // Filter out moves that leave king in check
        return moves.stream()
                .filter(this::isLegalMove)
                .toList();
    }

    private List<Move> getPieceMoves(int rank, int file, char piece, String from) {
        List<Move> moves = new ArrayList<>();
        char pieceType = Character.toLowerCase(piece);

        switch (pieceType) {
            case 'p' -> addPawnMoves(rank, file, from, moves);
            case 'n' -> addKnightMoves(rank, file, from, moves);
            case 'b' -> addBishopMoves(rank, file, from, moves);
            case 'r' -> addRookMoves(rank, file, from, moves);
            case 'q' -> addQueenMoves(rank, file, from, moves);
            case 'k' -> addKingMoves(rank, file, from, moves);
        }

        return moves;
    }

    private void addPawnMoves(int rank, int file, String from, List<Move> moves) {
        int direction = whiteTurn ? -1 : 1;
        int startRank = whiteTurn ? 6 : 1;
        int promotionRank = whiteTurn ? 0 : 7;

        // Forward one square
        int newRank = rank + direction;
        if (newRank >= 0 && newRank < 8 && board[newRank][file] == '.') {
            String to = toAlgebraic(newRank, file);
            if (newRank == promotionRank) {
                addPromotions(from, to, moves);
            } else {
                moves.add(new Move(from, to));
            }

            // Forward two squares from starting position
            if (rank == startRank && board[rank + 2 * direction][file] == '.') {
                moves.add(new Move(from, toAlgebraic(rank + 2 * direction, file)));
            }
        }

        // Captures
        for (int df : new int[] { -1, 1 }) {
            int newFile = file + df;
            if (newFile >= 0 && newFile < 8 && newRank >= 0 && newRank < 8) {
                char target = board[newRank][newFile];
                String to = toAlgebraic(newRank, newFile);

                // Regular capture
                if (target != '.' && isWhitePiece(target) != whiteTurn) {
                    if (newRank == promotionRank) {
                        addPromotions(from, to, moves);
                    } else {
                        moves.add(new Move(from, to));
                    }
                }

                // En passant
                if (to.equals(enPassantTarget)) {
                    moves.add(new Move(from, to));
                }
            }
        }
    }

    private void addPromotions(String from, String to, List<Move> moves) {
        for (String piece : Arrays.asList("q", "r", "b", "n")) {
            moves.add(new Move(from, to, piece));
        }
    }

    private void addKnightMoves(int rank, int file, String from, List<Move> moves) {
        int[][] offsets = { { -2, -1 }, { -2, 1 }, { -1, -2 }, { -1, 2 }, { 1, -2 }, { 1, 2 }, { 2, -1 }, { 2, 1 } };
        for (int[] offset : offsets) {
            int newRank = rank + offset[0];
            int newFile = file + offset[1];
            if (isValidSquare(newRank, newFile)) {
                char target = board[newRank][newFile];
                if (target == '.' || isWhitePiece(target) != whiteTurn) {
                    moves.add(new Move(from, toAlgebraic(newRank, newFile)));
                }
            }
        }
    }

    private void addBishopMoves(int rank, int file, String from, List<Move> moves) {
        int[][] directions = { { -1, -1 }, { -1, 1 }, { 1, -1 }, { 1, 1 } };
        addSlidingMoves(rank, file, from, directions, moves);
    }

    private void addRookMoves(int rank, int file, String from, List<Move> moves) {
        int[][] directions = { { -1, 0 }, { 1, 0 }, { 0, -1 }, { 0, 1 } };
        addSlidingMoves(rank, file, from, directions, moves);
    }

    private void addQueenMoves(int rank, int file, String from, List<Move> moves) {
        int[][] directions = { { -1, -1 }, { -1, 0 }, { -1, 1 }, { 0, -1 }, { 0, 1 }, { 1, -1 }, { 1, 0 }, { 1, 1 } };
        addSlidingMoves(rank, file, from, directions, moves);
    }

    private void addSlidingMoves(int rank, int file, String from, int[][] directions, List<Move> moves) {
        for (int[] dir : directions) {
            int newRank = rank + dir[0];
            int newFile = file + dir[1];

            while (isValidSquare(newRank, newFile)) {
                char target = board[newRank][newFile];
                if (target == '.') {
                    moves.add(new Move(from, toAlgebraic(newRank, newFile)));
                } else {
                    if (isWhitePiece(target) != whiteTurn) {
                        moves.add(new Move(from, toAlgebraic(newRank, newFile)));
                    }
                    break;
                }
                newRank += dir[0];
                newFile += dir[1];
            }
        }
    }

    private void addKingMoves(int rank, int file, String from, List<Move> moves) {
        int[][] offsets = { { -1, -1 }, { -1, 0 }, { -1, 1 }, { 0, -1 }, { 0, 1 }, { 1, -1 }, { 1, 0 }, { 1, 1 } };
        for (int[] offset : offsets) {
            int newRank = rank + offset[0];
            int newFile = file + offset[1];
            if (isValidSquare(newRank, newFile)) {
                char target = board[newRank][newFile];
                if (target == '.' || isWhitePiece(target) != whiteTurn) {
                    moves.add(new Move(from, toAlgebraic(newRank, newFile)));
                }
            }
        }

        // Castling (basic, doesn't check if king passes through check yet)
        if (whiteTurn && rank == 7 && file == 4) {
            if (castlingRights.contains("K") && board[7][5] == '.' && board[7][6] == '.') {
                moves.add(new Move("e1", "g1"));
            }
            if (castlingRights.contains("Q") && board[7][1] == '.' && board[7][2] == '.' && board[7][3] == '.') {
                moves.add(new Move("e1", "c1"));
            }
        } else if (!whiteTurn && rank == 0 && file == 4) {
            if (castlingRights.contains("k") && board[0][5] == '.' && board[0][6] == '.') {
                moves.add(new Move("e8", "g8"));
            }
            if (castlingRights.contains("q") && board[0][1] == '.' && board[0][2] == '.' && board[0][3] == '.') {
                moves.add(new Move("e8", "c8"));
            }
        }
    }

    private boolean isLegalMove(Move move) {
        Board copy = new Board(this);
        copy.makeMove(move, false); // Don't record history for test
        return !copy.isInCheck(!whiteTurn); // Check if original side's king is in check
    }

    public boolean makeMove(Move move) {
        return makeMove(move, true);
    }

    private boolean makeMove(Move move, boolean recordHistory) {
        int[] from = fromAlgebraic(move.getFrom());
        int[] to = fromAlgebraic(move.getTo());

        if (from == null || to == null)
            return false;

        char piece = board[from[0]][from[1]];
        char captured = board[to[0]][to[1]];

        // Basic move
        board[to[0]][to[1]] = piece;
        board[from[0]][from[1]] = '.';

        // Handle promotion
        if (move.getPromotion() != null) {
            char promotionPiece = whiteTurn ? Character.toUpperCase(move.getPromotion().charAt(0))
                    : move.getPromotion().charAt(0);
            board[to[0]][to[1]] = promotionPiece;
        }

        // Handle en passant capture
        if (Character.toLowerCase(piece) == 'p' && move.getTo().equals(enPassantTarget)) {
            int capturedPawnRank = whiteTurn ? to[0] + 1 : to[0] - 1;
            board[capturedPawnRank][to[1]] = '.';
        }

        // Handle castling
        if (Character.toLowerCase(piece) == 'k' && Math.abs(to[1] - from[1]) == 2) {
            if (to[1] == 6) { // Kingside
                board[to[0]][5] = board[to[0]][7];
                board[to[0]][7] = '.';
            } else { // Queenside
                board[to[0]][3] = board[to[0]][0];
                board[to[0]][0] = '.';
            }
        }

        // Update en passant target
        String oldEnPassant = enPassantTarget;
        enPassantTarget = "-";
        if (Character.toLowerCase(piece) == 'p' && Math.abs(to[0] - from[0]) == 2) {
            int epRank = (from[0] + to[0]) / 2;
            enPassantTarget = toAlgebraic(epRank, to[1]);
        }

        // Update castling rights
        String oldCastling = castlingRights;
        if (piece == 'K')
            castlingRights = castlingRights.replace("K", "").replace("Q", "");
        if (piece == 'k')
            castlingRights = castlingRights.replace("k", "").replace("q", "");
        if (piece == 'R' && from[0] == 7 && from[1] == 0)
            castlingRights = castlingRights.replace("Q", "");
        if (piece == 'R' && from[0] == 7 && from[1] == 7)
            castlingRights = castlingRights.replace("K", "");
        if (piece == 'r' && from[0] == 0 && from[1] == 0)
            castlingRights = castlingRights.replace("q", "");
        if (piece == 'r' && from[0] == 0 && from[1] == 7)
            castlingRights = castlingRights.replace("k", "");
        if (castlingRights.isEmpty())
            castlingRights = "-";

        // Update clocks
        halfMoveClock = (captured != '.' || Character.toLowerCase(piece) == 'p') ? 0 : halfMoveClock + 1;
        if (!whiteTurn)
            fullMoveNumber++;

        whiteTurn = !whiteTurn;

        if (recordHistory) {
            moveHistory.add(move);
            positionHistory.add(toFen());
        }

        return true;
    }

    public boolean isInCheck(boolean white) {
        int[] kingPos = findKing(white);
        if (kingPos == null)
            return false;
        return isSquareAttacked(kingPos[0], kingPos[1], !white);
    }

    private int[] findKing(boolean white) {
        char king = white ? 'K' : 'k';
        for (int rank = 0; rank < 8; rank++) {
            for (int file = 0; file < 8; file++) {
                if (board[rank][file] == king) {
                    return new int[] { rank, file };
                }
            }
        }
        return null;
    }

    private boolean isSquareAttacked(int rank, int file, boolean byWhite) {
        // Check for pawn attacks
        int pawnDir = byWhite ? 1 : -1;
        char pawn = byWhite ? 'P' : 'p';
        for (int df : new int[] { -1, 1 }) {
            int attackRank = rank + pawnDir;
            int attackFile = file + df;
            if (isValidSquare(attackRank, attackFile) && board[attackRank][attackFile] == pawn) {
                return true;
            }
        }

        // Check for knight attacks
        char knight = byWhite ? 'N' : 'n';
        int[][] knightOffsets = { { -2, -1 }, { -2, 1 }, { -1, -2 }, { -1, 2 }, { 1, -2 }, { 1, 2 }, { 2, -1 },
                { 2, 1 } };
        for (int[] offset : knightOffsets) {
            int r = rank + offset[0], f = file + offset[1];
            if (isValidSquare(r, f) && board[r][f] == knight)
                return true;
        }

        // Check for sliding piece attacks
        char queen = byWhite ? 'Q' : 'q';
        char rook = byWhite ? 'R' : 'r';
        char bishop = byWhite ? 'B' : 'b';

        int[][] rookDirs = { { -1, 0 }, { 1, 0 }, { 0, -1 }, { 0, 1 } };
        if (checkSlidingAttack(rank, file, rookDirs, rook, queen))
            return true;

        int[][] bishopDirs = { { -1, -1 }, { -1, 1 }, { 1, -1 }, { 1, 1 } };
        if (checkSlidingAttack(rank, file, bishopDirs, bishop, queen))
            return true;

        // Check for king attacks
        char king = byWhite ? 'K' : 'k';
        int[][] kingOffsets = { { -1, -1 }, { -1, 0 }, { -1, 1 }, { 0, -1 }, { 0, 1 }, { 1, -1 }, { 1, 0 }, { 1, 1 } };
        for (int[] offset : kingOffsets) {
            int r = rank + offset[0], f = file + offset[1];
            if (isValidSquare(r, f) && board[r][f] == king)
                return true;
        }

        return false;
    }

    private boolean checkSlidingAttack(int rank, int file, int[][] directions, char piece1, char piece2) {
        for (int[] dir : directions) {
            int r = rank + dir[0], f = file + dir[1];
            while (isValidSquare(r, f)) {
                char p = board[r][f];
                if (p != '.') {
                    if (p == piece1 || p == piece2)
                        return true;
                    break;
                }
                r += dir[0];
                f += dir[1];
            }
        }
        return false;
    }

    public GameStatus getGameStatus() {
        List<Move> legalMoves = getLegalMoves();
        boolean inCheck = isInCheck(whiteTurn);

        if (legalMoves.isEmpty()) {
            if (inCheck) {
                return whiteTurn ? GameStatus.CHECKMATE_BLACK_WINS : GameStatus.CHECKMATE_WHITE_WINS;
            } else {
                return GameStatus.STALEMATE;
            }
        }

        if (halfMoveClock >= 100) {
            return GameStatus.DRAW_BY_FIFTY_MOVE;
        }

        // Check for threefold repetition
        String currentPos = toFen().split(" ")[0]; // Just the board position
        long repetitions = positionHistory.stream()
                .map(fen -> fen.split(" ")[0])
                .filter(pos -> pos.equals(currentPos))
                .count();
        if (repetitions >= 3) {
            return GameStatus.DRAW_BY_REPETITION;
        }

        return GameStatus.ONGOING;
    }

    private boolean isWhitePiece(char piece) {
        return Character.isUpperCase(piece);
    }

    private boolean isValidSquare(int rank, int file) {
        return rank >= 0 && rank < 8 && file >= 0 && file < 8;
    }

    private String toAlgebraic(int rank, int file) {
        return "" + (char) ('a' + file) + (8 - rank);
    }

    private int[] fromAlgebraic(String square) {
        if (square == null || square.length() != 2)
            return null;
        int file = square.charAt(0) - 'a';
        int rank = 8 - Character.getNumericValue(square.charAt(1));
        return isValidSquare(rank, file) ? new int[] { rank, file } : null;
    }

    public static Board fromFen(String fen) {
        return new Board(fen);
    }

    public char getPieceAt(String square) {
        int[] pos = fromAlgebraic(square);
        if (pos == null)
            return '.';
        return board[pos[0]][pos[1]];
    }

    public Move parseSanMove(String san) {
        if (san == null || san.isEmpty())
            return null;

        // Remove check/checkmate symbols and annotations
        String cleanSan = san.replaceAll("[+#!?]", "").trim();
        if (cleanSan.isEmpty())
            return null;

        List<Move> legalMoves = getLegalMoves();

        // Castling
        if (cleanSan.equals("O-O") || cleanSan.equals("0-0")) {
            String from = whiteTurn ? "e1" : "e8";
            String to = whiteTurn ? "g1" : "g8";
            return legalMoves.stream()
                    .filter(m -> m.getFrom().equals(from) && m.getTo().equals(to))
                    .findFirst().orElse(null);
        }
        if (cleanSan.equals("O-O-O") || cleanSan.equals("0-0-0")) {
            String from = whiteTurn ? "e1" : "e8";
            String to = whiteTurn ? "c1" : "c8";
            return legalMoves.stream()
                    .filter(m -> m.getFrom().equals(from) && m.getTo().equals(to))
                    .findFirst().orElse(null);
        }

        // Parse piece, disambiguator, capture, target square, promotion
        char piece = 'P'; // Default pawn
        String promotion = null;
        int idx = 0;

        if (Character.isUpperCase(cleanSan.charAt(0)) && cleanSan.charAt(0) != 'O') {
            piece = cleanSan.charAt(0);
            idx = 1;
        }

        // Check for promotion
        if (cleanSan.contains("=")) {
            int promoIdx = cleanSan.indexOf("=");
            promotion = cleanSan.substring(promoIdx + 1, promoIdx + 2).toLowerCase();
            cleanSan = cleanSan.substring(0, promoIdx);
        }

        // Remove capture symbol
        cleanSan = cleanSan.substring(idx).replace("x", "");

        // The last two characters should be the target square
        if (cleanSan.length() < 2)
            return null;

        String targetSquare = cleanSan.substring(cleanSan.length() - 2);
        String disambiguator = cleanSan.length() > 2 ? cleanSan.substring(0, cleanSan.length() - 2) : "";

        final char pieceChar = whiteTurn ? piece : Character.toLowerCase(piece);
        final String promo = promotion;

        // Find matching move
        return legalMoves.stream()
                .filter(m -> {
                    char movedPiece = getPieceAt(m.getFrom());
                    if (Character.toLowerCase(movedPiece) != Character.toLowerCase(pieceChar))
                        return false;
                    if (!m.getTo().equals(targetSquare))
                        return false;

                    // Check disambiguator
                    if (!disambiguator.isEmpty()) {
                        String from = m.getFrom();
                        if (disambiguator.length() == 1) {
                            char d = disambiguator.charAt(0);
                            if (Character.isLetter(d) && from.charAt(0) != d)
                                return false;
                            if (Character.isDigit(d) && from.charAt(1) != d)
                                return false;
                        } else if (disambiguator.length() == 2) {
                            if (!from.equals(disambiguator))
                                return false;
                        }
                    }

                    // Check promotion
                    if (promo != null) {
                        return promo.equals(m.getPromotion());
                    }
                    return true;
                })
                .findFirst().orElse(null);
    }
}
