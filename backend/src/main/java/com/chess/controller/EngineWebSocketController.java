package com.chess.controller;

import com.chess.dto.EngineConfig;
import com.chess.dto.EngineMoveRequest;
import com.chess.dto.EngineMoveResponse;
import com.chess.dto.websocket.EngineStreamFrame;
import com.chess.dto.websocket.EngineStreamMessage;
import com.chess.service.EngineService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Slf4j
@Controller
@RequiredArgsConstructor
public class EngineWebSocketController {

        private final SimpMessagingTemplate messagingTemplate;
        private final EngineService engineService;
        private final ExecutorService executorService = Executors.newFixedThreadPool(
                        Runtime.getRuntime().availableProcessors());

        @MessageMapping("/engine/search")
        public void handleSearch(@Payload EngineStreamMessage message,
                        SimpMessageHeaderAccessor headerAccessor) {
                String sessionId = headerAccessor.getSessionId();
                String requestId = message.getRequestId();
                String clientId = message.getClientId();

                log.info("WebSocket search request: {} for client: {}. FEN: {}. Config: {}",
                                requestId, clientId, message.getFen(), message.getConfig());

                if ("cancel".equals(message.getAction())) {
                        engineService.cancelSearch(sessionId, requestId);

                        EngineStreamFrame cancelFrame = EngineStreamFrame.builder()
                                        .requestId(requestId)
                                        .type("cancelled")
                                        .build();

                        messagingTemplate.convertAndSend("/topic/engine/" + clientId, cancelFrame);
                        return;
                }

                // Execute search in background
                executorService.submit(() -> {
                        try {
                                // Send initial frame
                                EngineStreamFrame startFrame = EngineStreamFrame.builder()
                                                .requestId(requestId)
                                                .type("frame")
                                                .bestSoFar(null)
                                                .build();

                                messagingTemplate.convertAndSend("/topic/engine/" + clientId, startFrame);

                                // Perform search
                                EngineMoveRequest moveRequest = EngineMoveRequest.builder()
                                                .fen(message.getFen())
                                                .config(message.getConfig() != null ? message.getConfig()
                                                                : EngineConfig.defaults())
                                                .build();

                                log.info("Executing engine search via WebSocket for req: {}", requestId);
                                EngineMoveResponse result = engineService.findBestMove(moveRequest);

                                // Send done frame with results
                                EngineStreamFrame doneFrame = EngineStreamFrame.builder()
                                                .requestId(requestId)
                                                .type("done")
                                                .bestMove(result.getBestMove())
                                                .pv(result.getPv())
                                                .eval(result.getEval())
                                                .rootSummary(result.getRootSummary())
                                                .elapsedMs(result.getElapsedMs())
                                                .build();

                                messagingTemplate.convertAndSend("/topic/engine/" + clientId, doneFrame);

                                log.info("WebSocket search complete: {} -> {}", requestId, result.getBestMove());

                        } catch (Exception e) {
                                log.error("WebSocket search failed: {}", requestId, e);

                                EngineStreamFrame errorFrame = EngineStreamFrame.builder()
                                                .requestId(requestId)
                                                .type("error")
                                                .errorMessage(e.getMessage())
                                                .build();

                                messagingTemplate.convertAndSend("/topic/engine/" + clientId, errorFrame);
                        }
                });
        }
}
