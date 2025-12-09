import { Chessboard } from 'react-chessboard';
import { useGameStore } from '@/stores/gameStore';
import { useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';

interface GameBoardProps {
  interactive?: boolean;
  fen?: string;
  orientation?: 'white' | 'black';
  size?: 'sm' | 'md' | 'lg';
  showCoordinates?: boolean;
  onMoveComplete?: () => void;
}

export function GameBoard({
  interactive = true,
  fen: propFen,
  orientation,
  size = 'lg',
  showCoordinates = true,
  onMoveComplete
}: GameBoardProps) {
  const { fen: storeFen, makeMove, actualPlayerColor, gameState, activePlayer } = useGameStore();

  const fen = propFen ?? storeFen;
  const boardOrientation = orientation ?? actualPlayerColor;

  const isPlayerTurn = actualPlayerColor === activePlayer;

  const onPieceDrop = useCallback(
    (sourceSquare: string, targetSquare: string, piece: string) => {
      if (!interactive || gameState !== 'playing') return false;
      if (!isPlayerTurn) return false;

      console.log('Player move:', sourceSquare, targetSquare, piece);

      const success = makeMove(sourceSquare, targetSquare, piece);
      // if (success && onMoveComplete) {
      //   onMoveComplete();
      // }
      return success;
    },
    [interactive, makeMove, gameState, isPlayerTurn, onMoveComplete]
  );



  const sizeClass = useMemo(() => {
    switch (size) {
      case 'sm': return 'max-w-[400px]';
      case 'md': return 'max-w-[500px]';
      case 'lg': return 'max-w-[600px]';
      default: return 'max-w-[600px]';
    }
  }, [size]);

  const customDarkSquareStyle = useMemo(() => ({
    backgroundColor: 'hsl(215, 25%, 28%)',
    transition: 'background-color 0.2s ease'
  }), []);

  const customLightSquareStyle = useMemo(() => ({
    backgroundColor: 'hsl(210, 20%, 68%)',
    transition: 'background-color 0.2s ease'
  }), []);

  const customBoardStyle = useMemo(() => ({
    borderRadius: '12px',
    boxShadow: `
      0 4px 6px -1px rgba(0, 0, 0, 0.1),
      0 2px 4px -1px rgba(0, 0, 0, 0.06),
      0 20px 25px -5px rgba(0, 0, 0, 0.1),
      0 10px 10px -5px rgba(0, 0, 0, 0.04),
      inset 0 0 0 1px rgba(255, 255, 255, 0.1)
    `,
  }), []);

  const customDropSquareStyle = useMemo(() => ({
    boxShadow: 'inset 0 0 0 4px rgba(255, 255, 0, 0.4)',
    backgroundColor: 'rgba(255, 255, 0, 0.2)',
  }), []);

  return (
    <motion.div
      className={`w-full ${sizeClass} aspect-square mx-auto`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <div className="relative rounded-xl overflow-hidden">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 pointer-events-none z-10 rounded-xl" />

        <Chessboard
          position={fen}
          boardOrientation={boardOrientation}
          arePiecesDraggable={interactive && gameState === 'playing' && isPlayerTurn}
          onPieceDrop={interactive ? onPieceDrop : undefined}
          customBoardStyle={customBoardStyle}
          customDarkSquareStyle={customDarkSquareStyle}
          customLightSquareStyle={customLightSquareStyle}
          customDropSquareStyle={customDropSquareStyle}
          showBoardNotation={showCoordinates}
          animationDuration={200}
          areArrowsAllowed={false}
        />

        {/* Turn indicator overlay */}
        {gameState === 'playing' && !isPlayerTurn && (
          <motion.div
            className="absolute inset-0 bg-black/10 flex items-center justify-center pointer-events-none z-20 rounded-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="bg-background/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="text-sm font-medium">Engine thinking...</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
