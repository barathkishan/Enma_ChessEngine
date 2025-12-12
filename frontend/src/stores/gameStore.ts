import { create } from 'zustand';
import { Chess } from 'chess.js';
import { useState } from 'react';
import { apiService, EngineConfig } from '@/lib/api';

export type BotStyle = 'aggressive' | 'solid' | 'positional' | 'training';
export type PlayerColor = 'white' | 'black' | 'random';
export type GameState = 'setup' | 'playing' | 'ended';

interface TimeControl {
  minutes: number;
  increment: number;
  label: string;
}

interface GameStore {
  // Game state
  chess: Chess;
  gameId: string;
  fen: string;
  history: string[];
  gameState: GameState;
  result: string | null;
  resultReason: string | null;

  // Clocks
  whiteTime: number;
  blackTime: number;
  activePlayer: 'white' | 'black' | 'random';

  // Setup options
  engineConfig: EngineConfig;

  playerColor: PlayerColor;
  actualPlayerColor: 'white' | 'black';
  timeControl: TimeControl;

  // Actions
  setEngineConfig: (config: EngineConfig) => void;
  setPlayerColor: (color: PlayerColor) => void;
  setTimeControl: (tc: TimeControl) => void;
  startGame: () => void;
  makeMove: (from: string, to: string, promotion?: string) => boolean;
  resetGame: () => void;
  updateTime: (color: 'white' | 'black', time: number) => void;
  setResult: (result: string) => void;
  flipBoard: () => void;
}

export const TIME_CONTROLS: TimeControl[] = [
  { minutes: 1, increment: 0, label: 'Bullet' },
  { minutes: 2, increment: 1, label: 'Bullet' },
  { minutes: 3, increment: 0, label: 'Blitz' },
  { minutes: 3, increment: 2, label: 'Blitz' },
  { minutes: 5, increment: 0, label: 'Blitz' },
  { minutes: 5, increment: 3, label: 'Blitz' },
  { minutes: 10, increment: 0, label: 'Rapid' },
  { minutes: 10, increment: 5, label: 'Rapid' },
  { minutes: 15, increment: 10, label: 'Rapid' },
  { minutes: 30, increment: 0, label: 'Classical' },
];

const createNewChess = () => new Chess();

export const useGameStore = create<GameStore>((set, get) => ({
  gameId: '',
  chess: createNewChess(),
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  history: [],
  gameState: 'setup',
  result: null,
  resultReason: null,

  whiteTime: 600000,
  blackTime: 600000,
  activePlayer: 'white',

  engineConfig: {
    style: 'solid',
    rating: 3000,
    simulations: 10,
    randomness: 0.1,
    explorationConstant: 1.414,
    maxTimeMs: 2000,
  },

  playerColor: 'white',
  actualPlayerColor: 'white',
  timeControl: TIME_CONTROLS[6],

  setEngineConfig: (config) => set({ engineConfig: config }),
  setPlayerColor: (color) => set({ playerColor: color }),
  setTimeControl: (tc) => set({ timeControl: tc }),

  startGame: () => {

    apiService.createNewGame({
      engineConfig: {
        style: get().engineConfig.style,
        rating: get().engineConfig.rating,
        simulations: get().engineConfig.simulations,
        randomness: get().engineConfig.randomness,
        explorationConstant: get().engineConfig.explorationConstant,
        maxTimeMs: get().engineConfig.maxTimeMs,
      },
      playerColor: get().playerColor,
      timeControlMinutes: get().timeControl.minutes,
      timeControlIncrement: get().timeControl.increment,

    }).then((response) => {

      console.log(response);
      const chess = new Chess();
      set({
        chess,
        gameId: response.id,
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        history: [],
        gameState: 'playing',
        result: null,
        whiteTime: get().timeControl.minutes * 60 * 1000 + get().timeControl.increment * 1000,
        blackTime: get().timeControl.minutes * 60 * 1000 + get().timeControl.increment * 1000,
        activePlayer: 'white',
        engineConfig: get().engineConfig,
        playerColor: get().playerColor,
        actualPlayerColor: response.playerColor === 'random' ? 'white' : response.playerColor,
        timeControl: get().timeControl,
      });

    });
  },

  makeMove: (from, to, piece) => {
    const { chess, timeControl, activePlayer } = get();
    try {
      // Handle promotion: if promotion arg is a valid code (q,r,b,n) use it, otherwise default to 'q' if move is promotion
      // The frontend might pass the piece code (e.g. 'wP') as the 3rd arg in some drag scenarios, so we sanitize it.
      const promotionChar = (piece && ['q', 'r', 'b', 'n', 'k'].includes(piece.toLowerCase())) ? piece : 'q';

      const move = chess.move({ from, to, promotion: promotionChar });

      if (move) {
        const newActivePlayer = chess.turn() === 'w' ? 'white' : 'black';

        // Add increment to the player who just moved
        const increment = timeControl.increment * 1000;
        const timeKey = activePlayer === 'white' ? 'whiteTime' : 'blackTime';
        const currentTime = get()[timeKey];


        set((state) => ({
          fen: chess.fen(),
          history: [...state.history, move.san],
          activePlayer: newActivePlayer,
          [timeKey]: currentTime + increment,
        }));

        // Check for game end
        if (chess.isGameOver()) {
          let turn = chess.turn();
          let result = 'Draw';
          let resultReason = 'Draw by 50-move rule';
          if (chess.isCheckmate()) {
            result = chess.turn() === 'w' ? 'Black' : 'White';
            resultReason = 'Checkmate';
          } else if (chess.isStalemate()) {
            result = 'Draw';
            resultReason = 'Stalemate';
          } else if (chess.isThreefoldRepetition()) {
            result = 'Draw';
            resultReason = 'Repetition';
          } else if (chess.isInsufficientMaterial()) {
            result = 'Draw';
            resultReason = 'Insufficient material';
          } else if (chess.isDraw()) {
            result = 'Draw';
            resultReason = '50-move rule';
          }

          set({ gameState: 'ended', result: result, resultReason: resultReason });
        }

        return true;
      }
    } catch (e) {
      console.error('Invalid move:', e);
      return false;
    }
    return false;
  },


  // TODO: Need to update this function
  // botMove: (move) => {
  //   const { chess } = get();
  //   const newChess = chess.move(move);
  //   set({ chess: newChess, fen: newChess.fen() });
  // },

  resetGame: () => {
    const newChess = createNewChess();
    set({
      chess: newChess,
      fen: newChess.fen(),
      history: [],
      activePlayer: 'white',
      whiteTime: 600000,
      blackTime: 600000,
      gameState: 'setup',
      result: null,
    });
  },

  updateTime: (color, time) => set({
    [color === 'white' ? 'whiteTime' : 'blackTime']: time,
  }),

  setResult: (result) => set({ gameState: 'ended', result }),

  flipBoard: () => set((state) => ({
    actualPlayerColor: state.actualPlayerColor === 'white' ? 'black' : 'white',
  })),
}));
