package com.chess.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EngineAnalyzeRequest {

    @NotBlank(message = "PGN is required")
    private String pgn;

    @Valid
    private EngineConfig config;

    private Boolean includeVariations; // Whether to include alternative variations

    private Integer depth; // Annotation depth
}
