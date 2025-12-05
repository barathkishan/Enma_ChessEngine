import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Chessboard } from 'react-chessboard';
import { Upload, Play, ChevronLeft, ChevronRight, SkipBack, SkipForward, Loader2, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { Chess } from 'chess.js';
import { apiService, AnnotatedMove } from '@/lib/api';

const classificationColors: Record<string, string> = {
  brilliant: 'bg-cyan-500 text-white',
  great: 'bg-blue-500 text-white',
  best: 'bg-green-500 text-white',
  good: 'bg-green-400 text-white',
  inaccuracy: 'bg-yellow-500 text-black',
  mistake: 'bg-orange-500 text-white',
  blunder: 'bg-red-500 text-white',
};

const classificationIcons: Record<string, typeof TrendingUp> = {
  brilliant: Sparkles,
  great: TrendingUp,
  best: TrendingUp,
  good: TrendingUp,
  inaccuracy: TrendingDown,
  mistake: TrendingDown,
  blunder: TrendingDown,
};

export default function Analyze() {
  const [pgn, setPgn] = useState('');
  const [currentFen, setCurrentFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const [moveIndex, setMoveIndex] = useState(-1);
  const [history, setHistory] = useState<string[]>([]);
  const [annotatedMoves, setAnnotatedMoves] = useState<AnnotatedMove[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [summary, setSummary] = useState<string | null>(null);

  const handleLoadPgn = () => {
    try {
      const chess = new Chess();
      chess.loadPgn(pgn);
      setHistory(chess.history());
      setMoveIndex(-1);
      setCurrentFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
      setAnnotatedMoves([]);
      setAccuracy(null);
      setSummary(null);
    } catch {
      // Invalid PGN
    }
  };

  const handleAnalyze = async () => {
    if (!pgn.trim()) return;

    setIsAnalyzing(true);
    try {
      const response = await apiService.analyzeGame(pgn);
      setAnnotatedMoves(response.moves);
      setAccuracy(response.accuracy);
      setSummary(response.summary);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const goToMove = (index: number) => {
    const chess = new Chess();
    for (let i = 0; i <= index && i < history.length; i++) {
      chess.move(history[i]);
    }
    setCurrentFen(chess.fen());
    setMoveIndex(index);
  };

  const currentAnnotation = moveIndex >= 0 && annotatedMoves[moveIndex]
    ? annotatedMoves[moveIndex]
    : null;

  return (
    <motion.div
      className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-background via-background to-muted/30"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="container px-4 py-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
              Analysis Board
            </h1>
            <p className="text-muted-foreground mt-2">
              Import a game and get detailed move-by-move analysis
            </p>
          </div>

          <div className="grid lg:grid-cols-[1fr_420px] gap-6">
            {/* Board Section */}
            <div className="space-y-4">
              {/* Accuracy Bar */}
              {accuracy !== null && (
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  className="flex items-center gap-4 p-4 rounded-lg bg-muted/50"
                >
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">Game Accuracy</span>
                      <span className="font-bold">{accuracy.toFixed(1)}%</span>
                    </div>
                    <Progress value={accuracy} className="h-2" />
                  </div>
                </motion.div>
              )}

              {/* Board */}
              <motion.div
                className="w-full max-w-[600px] aspect-square mx-auto"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="relative rounded-xl overflow-hidden shadow-2xl">
                  <Chessboard
                    position={currentFen}
                    boardOrientation="white"
                    arePiecesDraggable={false}
                    customBoardStyle={{
                      borderRadius: '12px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    }}
                    customDarkSquareStyle={{ backgroundColor: 'hsl(215, 25%, 28%)' }}
                    customLightSquareStyle={{ backgroundColor: 'hsl(210, 20%, 68%)' }}
                  />
                </div>
              </motion.div>

              {/* Navigation Controls */}
              {history.length > 0 && (
                <motion.div
                  className="flex items-center justify-center gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <Button variant="outline" size="icon" onClick={() => goToMove(-1)}>
                    <SkipBack className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => goToMove(Math.max(-1, moveIndex - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground px-4 min-w-[80px] text-center">
                    {moveIndex + 1} / {history.length}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => goToMove(Math.min(history.length - 1, moveIndex + 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => goToMove(history.length - 1)}
                  >
                    <SkipForward className="h-4 w-4" />
                  </Button>
                </motion.div>
              )}

              {/* Current Move Analysis */}
              <AnimatePresence mode="wait">
                {currentAnnotation && (
                  <motion.div
                    key={moveIndex}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-lg">{currentAnnotation.move}</span>
                            <Badge className={classificationColors[currentAnnotation.classification] || 'bg-muted'}>
                              {currentAnnotation.classification}
                            </Badge>
                          </div>
                          <span className={`font-mono ${currentAnnotation.eval > 0 ? 'text-green-500' : currentAnnotation.eval < 0 ? 'text-red-500' : ''}`}>
                            {currentAnnotation.eval > 0 ? '+' : ''}{currentAnnotation.eval.toFixed(2)}
                          </span>
                        </div>
                        {currentAnnotation.comment && (
                          <p className="text-sm text-muted-foreground">{currentAnnotation.comment}</p>
                        )}
                        {currentAnnotation.bestMove && currentAnnotation.bestMove !== currentAnnotation.move && (
                          <p className="text-sm mt-2">
                            <span className="text-muted-foreground">Best was: </span>
                            <span className="font-mono font-medium">{currentAnnotation.bestMove}</span>
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Side Panel */}
            <div className="space-y-4">
              <Tabs defaultValue="pgn">
                <TabsList className="w-full">
                  <TabsTrigger value="pgn" className="flex-1">Import PGN</TabsTrigger>
                  <TabsTrigger value="moves" className="flex-1">Moves</TabsTrigger>
                </TabsList>

                <TabsContent value="pgn">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Load Game</CardTitle>
                      <CardDescription>Paste a PGN to analyze</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <Textarea
                        placeholder="1. e4 e5 2. Nf3 Nc6..."
                        value={pgn}
                        onChange={(e) => setPgn(e.target.value)}
                        rows={8}
                        className="font-mono text-sm"
                      />
                      <div className="flex gap-2">
                        <Button onClick={handleLoadPgn} className="flex-1 gap-2">
                          <Play className="h-4 w-4" />
                          Load PGN
                        </Button>
                        <Button variant="outline" className="gap-2">
                          <Upload className="h-4 w-4" />
                        </Button>
                      </div>
                      {history.length > 0 && (
                        <Button
                          onClick={handleAnalyze}
                          className="w-full gap-2"
                          disabled={isAnalyzing}
                          variant="secondary"
                        >
                          {isAnalyzing ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Analyzing...
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-4 w-4" />
                              Analyze with Engine
                            </>
                          )}
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="moves">
                  <Card>
                    <CardContent className="pt-4">
                      {history.length > 0 ? (
                        <div className="grid grid-cols-2 gap-1 text-sm max-h-[400px] overflow-y-auto">
                          {history.map((move, i) => {
                            const annotation = annotatedMoves[i];
                            const Icon = annotation ? classificationIcons[annotation.classification] : null;

                            return (
                              <motion.button
                                key={i}
                                onClick={() => goToMove(i)}
                                className={`text-left px-2 py-1.5 rounded flex items-center gap-1 hover:bg-muted transition-colors ${i === moveIndex ? 'bg-primary text-primary-foreground' : ''
                                  }`}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                {i % 2 === 0 && (
                                  <span className="text-muted-foreground mr-1 text-xs">
                                    {Math.floor(i / 2) + 1}.
                                  </span>
                                )}
                                <span className="font-mono">{move}</span>
                                {Icon && (
                                  <Icon className={`h-3 w-3 ml-auto ${annotation?.classification === 'blunder' ||
                                      annotation?.classification === 'mistake'
                                      ? 'text-red-500'
                                      : annotation?.classification === 'brilliant'
                                        ? 'text-cyan-500'
                                        : 'text-green-500'
                                    }`} />
                                )}
                              </motion.button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-center py-8">
                          Load a PGN to see moves
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              {/* Summary Card */}
              {summary && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="bg-gradient-to-br from-primary/5 to-transparent">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        Game Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{summary}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Engine Analysis Placeholder */}
              {!annotatedMoves.length && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Engine Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm text-center py-8">
                      Click "Analyze with Engine" to get move-by-move annotations
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
