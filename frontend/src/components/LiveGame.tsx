import { motion, AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { GameBoard } from './GameBoard';
import { Clock } from './Clock';
import { MoveList } from './MoveList';
import { useGameStore } from '@/stores/gameStore';
import { apiService, EngineMoveResponse, RootMoveSummary } from '@/lib/api';
import { webSocketService, EngineStreamFrame } from '@/lib/websocket';
import { RotateCcw, Flag, Handshake, ArrowLeftRight, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from '@/components/ui/use-toast';

export function LiveGame() {
  const {
    whiteTime,
    blackTime,
    activePlayer,
    actualPlayerColor,
    gameState,
    result,
    botRating,
    botStyle,
    updateTime,
    setResult,
    resetGame,
    flipBoard,
    makeMove,
    chess,
    fen,
  } = useGameStore();

  const [engineThinking, setEngineThinking] = useState(false);
  const [engineEval, setEngineEval] = useState<number | null>(null);
  const [rootSummary, setRootSummary] = useState<RootMoveSummary[]>([]);
  const [lastMoveTime, setLastMoveTime] = useState<number | null>(null);
  const currentRequestId = useRef<string | null>(null);
  const { toast } = useToast();

  const handleFlag = useCallback((color: 'white' | 'black') => {
    setResult(color === 'white' ? 'Black wins on time' : 'White wins on time');
  }, [setResult]);

  const handleResign = () => {
    const winner = actualPlayerColor === 'white' ? 'Black' : 'White';
    setResult(`${winner} wins by resignation`);
  };

  // Connect to WebSocket on mount
  useEffect(() => {
    webSocketService.connect();

    const subscription = webSocketService.subscribeToEngine((frame: EngineStreamFrame) => {
      if (frame.requestId !== currentRequestId.current) return;

      if (frame.type === 'frame') {
        // Update live analysis if available
        if (frame.eval !== undefined) setEngineEval(frame.eval);
        if (frame.rootSummary) setRootSummary(frame.rootSummary);
      } else if (frame.type === 'done' && frame.bestMove) {
        const from = frame.bestMove.substring(0, 2);
        const to = frame.bestMove.substring(2, 4);
        const promotion = frame.bestMove.length > 4 ? frame.bestMove.substring(4) : undefined;

        setEngineEval(frame.eval || 0);
        setRootSummary(frame.rootSummary || []);
        setLastMoveTime(frame.elapsedMs || 0);
        setEngineThinking(false);
        currentRequestId.current = null;

        makeMove(from, to, promotion);
      } else if (frame.type === 'error') {
        console.error('Engine error:', frame.errorMessage);
        setEngineThinking(false);
        currentRequestId.current = null;

        toast({
          variant: "destructive",
          title: "Engine Error",
          description: frame.errorMessage || "An unknown error occurred with the engine.",
        });
      }
    });

    return () => {
      if (currentRequestId.current) {
        webSocketService.cancelRequest(currentRequestId.current);
      }
      subscription?.unsubscribe();
      webSocketService.disconnect();
    };
  }, [makeMove]);



  // Engine move logic
  useEffect(() => {
    if (gameState !== 'playing') return;

    const isPlayerTurn = (actualPlayerColor === 'white' && activePlayer === 'white') ||
      (actualPlayerColor === 'black' && activePlayer === 'black');

    if (!isPlayerTurn && !engineThinking) {
      setEngineThinking(true);
      const requestId = uuidv4();
      currentRequestId.current = requestId;

      // Safety timeout
      const timeoutId = setTimeout(() => {
        if (currentRequestId.current === requestId) {
          console.error('Engine request timed out');
          setEngineThinking(false);
          currentRequestId.current = null;
        }
      }, 10000); // 10s timeout

      const handleRestFallback = () => {
        const startTime = Date.now();
        apiService.getEngineMove(fen, {
          style: botStyle,
          rating: botRating,
          simulations: 5000,
          maxTimeMs: 3000,
        })
          .then((response: EngineMoveResponse) => {
            if (currentRequestId.current !== requestId) return; // Request cancelled or superseded

            if (response.bestMove) {
              const from = response.bestMove.substring(0, 2);
              const to = response.bestMove.substring(2, 4);
              const promotion = response.bestMove.length > 4 ? response.bestMove.substring(4) : undefined;

              setEngineEval(response.eval);
              setRootSummary(response.rootSummary || []);
              setLastMoveTime(Date.now() - startTime);

              makeMove(from, to, promotion);
            }
          })
          .catch((error) => {
            if (currentRequestId.current !== requestId) return;
            console.error('Engine API error:', error);

            toast({
              variant: "destructive",
              title: "Connection Failed",
              description: "Could not connect to the chess engine. Please ensure the backend is running.",
            });
          })
          .finally(() => {
            if (currentRequestId.current === requestId) {
              setEngineThinking(false);
              currentRequestId.current = null;
              clearTimeout(timeoutId);
            }
          });
      };

      // Try WebSocket first
      try {
        const sent = webSocketService.requestEngineMove(requestId, fen, {
          style: botStyle,
          rating: botRating,
          simulations: 5000,
          maxTimeMs: 3000,
        });

        if (!sent) {
          console.warn('WebSocket not connected, falling back to REST');
          handleRestFallback();
        }
      } catch (e) {
        console.warn('WebSocket exception, falling back to REST', e);
        handleRestFallback();
      }
    }
  }, [activePlayer, actualPlayerColor, gameState, fen, botStyle, botRating, chess, makeMove, engineThinking, toast]);

  const opponentColor = actualPlayerColor === 'white' ? 'black' : 'white';
  const playerTime = actualPlayerColor === 'white' ? whiteTime : blackTime;
  const opponentTime = actualPlayerColor === 'white' ? blackTime : whiteTime;

  // Convert eval to bar percentage (0 = black winning, 50 = equal, 100 = white winning)
  const evalBarPercentage = engineEval !== null
    ? Math.min(95, Math.max(5, 50 + (engineEval * 50)))
    : 50;

  const handleOpponentFlag = useCallback(() => handleFlag(opponentColor), [handleFlag, opponentColor]);
  const handlePlayerFlag = useCallback(() => handleFlag(actualPlayerColor), [handleFlag, actualPlayerColor]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-7xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Board Section */}
        <div className="space-y-4">
          {/* Opponent Clock */}
          <Clock
            time={opponentTime}
            isActive={gameState === 'playing' && activePlayer === opponentColor}
            onTimeUpdate={(t) => updateTime(opponentColor, t)}
            onFlag={handleOpponentFlag}
            playerName={`Enma (${botRating})`}
            isThinking={engineThinking}
          />

          {/* Evaluation Bar */}
          <motion.div
            className="relative h-2 bg-muted rounded-full overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-foreground via-foreground to-primary/80 rounded-full"
              animate={{ width: `${evalBarPercentage}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              {engineEval !== null && (
                <span className="text-[10px] font-mono font-bold px-1 rounded bg-background/80">
                  {engineEval > 0 ? '+' : ''}{engineEval.toFixed(2)}
                </span>
              )}
            </div>
          </motion.div>

          {/* Board */}
          <GameBoard interactive={gameState === 'playing'} />

          {/* Player Clock */}
          <Clock
            time={playerTime}
            isActive={gameState === 'playing' && activePlayer === actualPlayerColor}
            onTimeUpdate={(t) => updateTime(actualPlayerColor, t)}
            onFlag={handlePlayerFlag}
            playerName="You"
            isPlayer
          />
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Game Result */}
          <AnimatePresence>
            {gameState === 'ended' && result && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
              >
                <Card className="border-primary bg-gradient-to-br from-primary/10 to-transparent">
                  <CardContent className="py-6 text-center">
                    <Sparkles className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <p className="text-xl font-bold text-primary">{result}</p>
                    <Button onClick={resetGame} className="mt-4 gap-2">
                      <Plus className="h-4 w-4" />
                      New Game
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <span>Game Controls</span>
                <span className="text-xs text-muted-foreground capitalize px-2 py-1 bg-muted rounded">
                  {botStyle}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={flipBoard} className="gap-2">
                  <ArrowLeftRight className="h-4 w-4" />
                  Flip
                </Button>
                <Button variant="outline" size="sm" disabled className="gap-2">
                  <Handshake className="h-4 w-4" />
                  Draw
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResign}
                  disabled={gameState !== 'playing'}
                  className="gap-2"
                >
                  <Flag className="h-4 w-4" />
                  Resign
                </Button>
                <Button variant="outline" size="sm" onClick={resetGame} className="gap-2">
                  <RotateCcw className="h-4 w-4" />
                  New
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Move List & Analysis */}
          <Card className="flex-1">
            <Tabs defaultValue="moves">
              <CardHeader className="pb-0">
                <TabsList className="w-full">
                  <TabsTrigger value="moves" className="flex-1">Moves</TabsTrigger>
                  <TabsTrigger value="analysis" className="flex-1">Analysis</TabsTrigger>
                </TabsList>
              </CardHeader>
              <CardContent className="pt-3">
                <TabsContent value="moves" className="mt-0">
                  <MoveList />
                </TabsContent>
                <TabsContent value="analysis" className="mt-0">
                  {rootSummary.length > 0 ? (
                    <div className="space-y-2 max-h-[280px] overflow-y-auto">
                      {rootSummary.slice(0, 5).map((summary, idx) => (
                        <motion.div
                          key={summary.move}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-center justify-between p-2 rounded bg-muted/50"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold">{summary.move}</span>
                            <span className="text-xs text-muted-foreground">
                              {(summary.winRate * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Progress value={summary.winRate * 100} className="w-16 h-2" />
                            <TrendingUp className={`h-3 w-3 ${summary.avgScore > 0 ? 'text-green-500' : 'text-red-500'}`} />
                          </div>
                        </motion.div>
                      ))}
                      {lastMoveTime && (
                        <p className="text-xs text-muted-foreground text-center mt-2">
                          Computed in {lastMoveTime}ms
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
                      {engineThinking ? (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                          <span>Analyzing position...</span>
                        </div>
                      ) : (
                        'Play a move to see analysis'
                      )}
                    </div>
                  )}
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
