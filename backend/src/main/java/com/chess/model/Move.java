package com.chess.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Move {
    private String from; // e.g., "e2"
    private String to; // e.g., "e4"
    private String promotion; // null for non-promotions, "q", "r", "b", "n" for promotions
    private boolean capture; // Set by board when making move
    private char capturedPiece; // The piece that was captured

    public Move(String from, String to) {
        this.from = from;
        this.to = to;
        this.promotion = null;
        this.capture = false;
    }

    public Move(String from, String to, String promotion) {
        this.from = from;
        this.to = to;
        this.promotion = promotion;
        this.capture = false;
    }

    public boolean isCapture() {
        return capture;
    }

    public boolean isPromotion() {
        return promotion != null && !promotion.isEmpty();
    }

    public boolean isCastling() {
        if (from == null || to == null)
            return false;
        // Kingside or queenside castling
        return (from.equals("e1") && (to.equals("g1") || to.equals("c1"))) ||
                (from.equals("e8") && (to.equals("g8") || to.equals("c8")));
    }

    public String toUci() {
        StringBuilder sb = new StringBuilder();
        sb.append(from).append(to);
        if (promotion != null && !promotion.isEmpty()) {
            sb.append(promotion.toLowerCase());
        }
        return sb.toString();
    }

    public String toSan() {
        // Simplified SAN - just return UCI for now
        // Full SAN would require board context
        return toUci();
    }

    @Override
    public String toString() {
        return toUci();
    }

    public static Move fromString(String moveStr) {
        if (moveStr.length() < 4) {
            throw new IllegalArgumentException("Invalid move string: " + moveStr);
        }
        String from = moveStr.substring(0, 2);
        String to = moveStr.substring(2, 4);
        String promotion = moveStr.length() > 4 ? moveStr.substring(4, 5) : null;
        return new Move(from, to, promotion);
    }
}
