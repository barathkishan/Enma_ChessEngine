package com.chess.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EngineConfig {

    @NotNull
    @Pattern(regexp = "^(aggressive|solid|positional|training)$", message = "Style must be one of: aggressive, solid, positional, training")
    private String style;

    @Min(400)
    @Max(3000)
    private Integer rating;

//    @Min(100)
//    @Max(50000)
    private Integer simulations;

    @DecimalMin("0.0")
    @DecimalMax("1.0")
    private Double randomness;

    @DecimalMin("0.5")
    @DecimalMax("3.0")
    private Double explorationConstant;

    @Min(100)
    @Max(30000)
    private Integer maxTimeMs;

    public static EngineConfig defaults() {
        return EngineConfig.builder()
                .style("solid")
                .rating(1500)
                .simulations(5000)
                .randomness(0.1)
                .explorationConstant(1.414)
                .maxTimeMs(2000)
                .build();
    }
}
