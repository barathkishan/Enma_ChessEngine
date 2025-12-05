import { Client } from '@stomp/stompjs';
import { EngineConfig, EngineMoveResponse } from './api';

export interface EngineStreamFrame {
    requestId: string;
    type: 'frame' | 'done' | 'error' | 'cancelled';
    bestMove?: string;
    pv?: string[];
    eval?: number;
    bestSoFar?: string;
    rootSummary?: EngineMoveResponse['rootSummary'];
    elapsedMs?: number;
    errorMessage?: string;
}

class WebSocketService {
    private client: Client;
    private connected: boolean = false;
    private subscriptions: Map<string, any> = new Map();

    constructor() {
        this.client = new Client({
            brokerURL: 'ws://localhost:8080/ws/engine',
            onConnect: () => {
                this.connected = true;
                console.log('Connected to WebSocket');
            },
            onDisconnect: () => {
                this.connected = false;
                console.log('Disconnected from WebSocket');
            },
            onStompError: (frame) => {
                console.error('Broker reported error: ' + frame.headers['message']);
                console.error('Additional details: ' + frame.body);
            },
        });
    }

    connect() {
        if (!this.connected) {
            this.client.activate();
        }
    }

    disconnect() {
        if (this.connected) {
            this.client.deactivate();
        }
    }

    subscribeToEngine(callback: (frame: EngineStreamFrame) => void) {
        if (!this.connected) {
            console.warn('Cannot subscribe, not connected');
            return;
        }

        const subscription = this.client.subscribe('/user/queue/engine', (message) => {
            const frame: EngineStreamFrame = JSON.parse(message.body);
            callback(frame);
        });

        return subscription;
    }

    requestEngineMove(requestId: string, fen: string, config: Partial<EngineConfig>): boolean {
        if (!this.connected) {
            console.warn('Cannot request move, not connected');
            return false;
        }

        this.client.publish({
            destination: '/app/engine/search',
            body: JSON.stringify({
                requestId,
                action: 'search',
                fen,
                config,
            }),
        });
        return true;
    }

    cancelRequest(requestId: string) {
        if (!this.connected) return;

        this.client.publish({
            destination: '/app/engine/search',
            body: JSON.stringify({
                requestId,
                action: 'cancel',
            }),
        });
    }
}

export const webSocketService = new WebSocketService();
