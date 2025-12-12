import { BotStyle, PlayerColor } from "@/stores/gameStore";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export interface EngineConfig {
    style: 'aggressive' | 'solid' | 'positional' | 'training';
    rating: number;
    simulations: number;
    randomness: number;
    explorationConstant: number;
    maxTimeMs: number;
}

export interface RootMoveSummary {
    move: string;
    visits: number;
    winRate: number;
    avgScore: number;
    tags: string[];
}

export interface EngineMoveResponse {
    bestMove: Move;
    pv: string[];
    eval: number;
    rootSummary: RootMoveSummary[];
    elapsedMs: number;
    treeId?: string;
}

export interface Move {
    from: string;
    to: string;
    promotion: string;
    capture: boolean;
    capturedPiece: string;
}

export interface AnnotatedMove {
    moveNumber: number;
    move: Move;
    fen: string;
    eval: number;
    evalChange: number;
    classification: string;
    bestMove: Move;
    variations?: Move[];
    comment: string;
    tags: string[];
}

export interface EngineAnalyzeResponse {
    moves: AnnotatedMove[];
    summary: string;
    accuracy: number;
    elapsedMs: number;
}

export interface UserProfile {
    userId: number;
    email: string;
    name: string;
    pictureUrl: string;
}

export interface UserStats {
    gamesPlayed: number;
    gamesWon: number;
    gamesLost: number;
    gamesDraw: number;
    winRate: number;
    trainingProgress: number;
    recentPerformance: {
        last10Wins: number;
        last10Losses: number;
        last10Draws: number;
        last10WinRate: number;
    };
}

export interface SavedGame {
    id: string;
    pgn: string;
    result: string;
    resultReason: string;
    engineStyle: string;
    engineRating: number;
    timeControlMinutes: number;
    timeControlIncrement: number;
    playerColor: "white" | "black" | "random";
    annotations: string;
    playedAt: string;
}

class ApiService {
    private async fetchWithAuth(url: string, options: RequestInit = {}) {
        const response = await fetch(`${API_BASE_URL}${url}`, {
            ...options,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        return response.json();
    }

    // Auth endpoints
    async loginWithGoogle(credential: string): Promise<UserProfile> {
        return this.fetchWithAuth('/api/auth/google', {
            method: 'POST',
            body: JSON.stringify({ credential }),
        });
    }

    async logout(): Promise<void> {
        await this.fetchWithAuth('/api/auth/logout', { method: 'POST' });
    }

    async getCurrentUser(): Promise<UserProfile | null> {
        try {
            return await this.fetchWithAuth('/api/auth/me');
        } catch {
            return null;
        }
    }

    // Engine endpoints
    async getEngineMove(fen: string, config: EngineConfig): Promise<EngineMoveResponse> {

        return this.fetchWithAuth('/api/engine/move', {
            method: 'POST',
            body: JSON.stringify({
                fen: fen,
                config: config,
            }),
        });
    }

    async analyzeGame(pgn: string, config: EngineConfig): Promise<EngineAnalyzeResponse> {
        return this.fetchWithAuth('/api/engine/analyze', {
            method: 'POST',
            body: JSON.stringify({
                pgn,
                config,
                includeVariations: true,
            }),
        });
    }

    // Game endpoints

    async createNewGame(gameData: {
        engineConfig: Partial<EngineConfig>;
        playerColor: PlayerColor;
        timeControlMinutes: number;
        timeControlIncrement: number;
    }): Promise<SavedGame> {
        return this.fetchWithAuth('/api/game/new', {
            method: 'POST',
            body: JSON.stringify(gameData),
        });
    }

    async saveGame(gameData: {
        pgn: string;
        result: string;
        resultReason?: string;
        engineConfig?: Partial<EngineConfig>;
        timeControlMinutes?: number;
        timeControlIncrement?: number;
        playerColor?: string;
        annotations?: string;
    }): Promise<SavedGame> {
        return this.fetchWithAuth('/api/game/save', {
            method: 'POST',
            body: JSON.stringify(gameData),
        });
    }

    async getGame(id: number): Promise<SavedGame> {
        return this.fetchWithAuth(`/api/game/${id}`);
    }

    async getMyGames(limit: number = 10): Promise<SavedGame[]> {
        return this.fetchWithAuth(`/api/game/my-games?limit=${limit}`);
    }

    // User stats endpoints
    async getUserStats(): Promise<UserStats> {
        return this.fetchWithAuth('/api/user/stats');
    }

    async updateUserStats(trainingProgress: number): Promise<UserStats> {
        return this.fetchWithAuth('/api/user/stats', {
            method: 'POST',
            body: JSON.stringify({ trainingProgress }),
        });
    }
}

export const apiService = new ApiService();
