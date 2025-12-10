package com.chess.dto.websocket;

import com.chess.dto.EngineConfig;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EngineStreamMessage {

    private String action; // "search", "cancel"
    private String requestId;
    private String clientId;
    private String fen;
    private EngineConfig config;
}
