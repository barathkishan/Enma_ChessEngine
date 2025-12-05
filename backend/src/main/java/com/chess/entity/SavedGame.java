package com.chess.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "saved_games")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedGame {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String pgn;

    @Column(nullable = false)
    private String result; // "white", "black", "draw"

    private String resultReason; // "checkmate", "resignation", "timeout", "stalemate", etc.

    // Engine configuration used
    private String engineStyle;
    private Integer engineRating;
    private Integer simulations;
    private Double explorationConstant;

    // Time control
    private Integer timeControlMinutes;
    private Integer timeControlIncrement;

    // Player info
    private String playerColor; // "white" or "black"

    // Metadata
    @Column(columnDefinition = "TEXT")
    private String annotations; // JSON array of move annotations

    @Column(nullable = false)
    private LocalDateTime playedAt;

    @PrePersist
    protected void onCreate() {
        playedAt = LocalDateTime.now();
    }
}
