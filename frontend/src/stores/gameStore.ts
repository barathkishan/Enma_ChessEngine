import { create } from 'zustand';
import { Chess } from 'chess.js';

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
  fen: string;
  history: string[];
  gameState: GameState;
  result: string | null;

  // Clocks
  whiteTime: number;
  blackTime: number;
  activePlayer: 'white' | 'black';

  // Setup options
  botRating: number;
  botStyle: BotStyle;
  playerColor: PlayerColor;
  actualPlayerColor: 'white' | 'black';
  timeControl: TimeControl;

  // Actions
  setBotRating: (rating: number) => void;
  setBotStyle: (style: BotStyle) => void;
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
  chess: createNewChess(),
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  history: [],
  gameState: 'setup',
  result: null,

  whiteTime: 600000,
  blackTime: 600000,
  activePlayer: 'white',

  botRating: 1500,
  botStyle: 'solid',
  playerColor: 'white',
  actualPlayerColor: 'white',
  timeControl: TIME_CONTROLS[6],

  setBotRating: (rating) => set({ botRating: rating }),
  setBotStyle: (style) => set({ botStyle: style }),
  setPlayerColor: (color) => set({ playerColor: color }),
  setTimeControl: (tc) => set({ timeControl: tc }),

  startGame: () => {
    const { playerColor, timeControl } = get();
    const actualColor = playerColor === 'random'
      ? (Math.random() > 0.5 ? 'white' : 'black')
      : playerColor;

    const timeMs = timeControl.minutes * 60 * 1000;
    const newChess = createNewChess();

    set({
      chess: newChess,
      fen: newChess.fen(),
      history: [],
      gameState: 'playing',
      result: null,
      whiteTime: timeMs,
      blackTime: timeMs,
      activePlayer: 'white',
      actualPlayerColor: actualColor,
    });
  },

  makeMove: (from, to, promotion) => {
    const { chess, timeControl, activePlayer } = get();
    try {
      const move = chess.move({ from, to, promotion: promotion || 'q' });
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
          let result = 'Draw';
          if (chess.isCheckmate()) {
            result = chess.turn() === 'w' ? 'Black wins by checkmate' : 'White wins by checkmate';
          } else if (chess.isStalemate()) {
            result = 'Draw by stalemate';
          } else if (chess.isThreefoldRepetition()) {
            result = 'Draw by repetition';
          } else if (chess.isInsufficientMaterial()) {
            result = 'Draw by insufficient material';
          } else if (chess.isDraw()) {
            result = 'Draw by 50-move rule';
          }
          set({ gameState: 'ended', result });
        }

        return true;
      }
    } catch (e) {
      console.error('Invalid move:', e);
      return false;
    }
    return false;
  },

  resetGame: () => {
    const newChess = createNewChess();
    set({
      chess: newChess,
      fen: newChess.fen(),
      history: [],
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
