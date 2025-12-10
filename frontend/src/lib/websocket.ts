import { Client } from '@stomp/stompjs';
import { EngineConfig, EngineMoveResponse } from './api';
import { v4 as uuidv4 } from 'uuid';
import { Move } from 'chess.js';

export interface EngineStreamFrame {
    requestId: string;
    type: 'frame' | 'done' | 'error' | 'cancelled';
    bestMove?: Move;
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
    private clientId: string = uuidv4();

    private connectListeners: (() => void)[] = [];

    constructor() {
        this.client = new Client({
            brokerURL: 'ws://localhost:8080/ws/engine',
            onConnect: () => {
                this.connected = true;
                console.log('Connected to WebSocket');
                this.connectListeners.forEach(listener => listener());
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
        if (!this.client.active) {
            this.client.activate();
        }
    }

    disconnect() {
        if (this.client.active) {
            this.client.deactivate();
        }
    }

    subscribeToEngine(callback: (frame: EngineStreamFrame) => void) {
        let subscription: any = null;

        const setupSubscription = () => {
            // Unsubscribe previous if exists (e.g. on reconnect)
            if (subscription) {
                try { subscription.unsubscribe(); } catch (e) { /* ignore */ }
            }

            subscription = this.client.subscribe(`/topic/engine/${this.clientId}`, (message) => {
                console.log('WS: Received message', message.body);
                const frame: EngineStreamFrame = JSON.parse(message.body);
                callback(frame);
            });
        };

        this.connectListeners.push(setupSubscription);

        if (this.connected) {
            setupSubscription();
        }

        return {
            unsubscribe: () => {
                if (subscription) {
                    try { subscription.unsubscribe(); } catch (e) { /* ignore */ }
                }
                this.connectListeners = this.connectListeners.filter(l => l !== setupSubscription);
            }
        };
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
                clientId: this.clientId,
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
