import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Trophy, TrendingUp, TrendingDown, Clock, Target, Play, Download, Eye, BarChart3, Swords, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiService, UserStats, SavedGame } from '@/lib/api';

// Fallback mock data
const mockStats: UserStats = {
  gamesPlayed: 47,
  gamesWon: 28,
  gamesLost: 15,
  gamesDraw: 4,
  winRate: 59.6,
  trainingProgress: 35,
  recentPerformance: {
    last10Wins: 6,
    last10Losses: 3,
    last10Draws: 1,
    last10WinRate: 60,
  },
};

const mockGames: SavedGame[] = [
  { id: 1, pgn: '', result: 'white', resultReason: 'checkmate', engineStyle: 'solid', engineRating: 1400, timeControlMinutes: 10, timeControlIncrement: 0, playerColor: 'white', annotations: '', playedAt: new Date().toISOString() },
  { id: 2, pgn: '', result: 'black', resultReason: 'resignation', engineStyle: 'aggressive', engineRating: 1600, timeControlMinutes: 5, timeControlIncrement: 3, playerColor: 'white', annotations: '', playedAt: new Date(Date.now() - 3600000).toISOString() },
  { id: 3, pgn: '', result: 'white', resultReason: 'checkmate', engineStyle: 'positional', engineRating: 1500, timeControlMinutes: 3, timeControlIncrement: 0, playerColor: 'white', annotations: '', playedAt: new Date(Date.now() - 86400000).toISOString() },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const [stats, setStats] = useState<UserStats>(mockStats);
  const [games, setGames] = useState<SavedGame[]>(mockGames);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userStats, userGames] = await Promise.all([
          apiService.getUserStats(),
          apiService.getMyGames(10),
        ]);
        setStats(userStats);
        setGames(userGames);
      } catch {
        // Use mock data if API fails
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  const getResultForPlayer = (game: SavedGame) => {
    if (game.result === 'draw') return 'draw';
    const playerWon = (game.playerColor === 'white' && game.result === 'white') ||
      (game.playerColor === 'black' && game.result === 'black');
    return playerWon ? 'win' : 'loss';
  };

  return (
    <motion.div
      className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background via-background to-muted/20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="container px-4 py-8 max-w-7xl mx-auto">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Header */}
          <motion.div variants={itemVariants} className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">Track your progress and review games</p>
            </div>
            <Link to="/play">
              <Button className="gap-2 shadow-lg shadow-primary/25 hover:shadow-xl transition-all">
                <Swords className="h-4 w-4" />
                Play Now
              </Button>
            </Link>
          </motion.div>

          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="relative overflow-hidden group hover:shadow-lg transition-all border-2 border-border/50 hover:border-primary/30">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  Total Games
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.gamesPlayed}</div>
                <p className="text-sm text-muted-foreground">All time</p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group hover:shadow-lg transition-all border-2 border-border/50 hover:border-primary/30">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-green-500" />
                  Win Rate
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.winRate.toFixed(1)}%</div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-green-500">{stats.gamesWon}W</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-red-500">{stats.gamesLost}L</span>
                  <span className="text-muted-foreground">/</span>
                  <span className="text-muted-foreground">{stats.gamesDraw}D</span>
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group hover:shadow-lg transition-all border-2 border-border/50 hover:border-primary/30">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  Recent Form
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold flex items-center gap-2">
                  {stats.recentPerformance.last10WinRate}%
                  {stats.recentPerformance.last10WinRate > stats.winRate ? (
                    <TrendingUp className="h-5 w-5 text-green-500" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-red-500" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">Last 10 games</p>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden group hover:shadow-lg transition-all border-2 border-border/50 hover:border-primary/30">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  Training
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.trainingProgress}%</div>
                <Progress value={stats.trainingProgress} className="mt-2 h-2" />
              </CardContent>
            </Card>
          </motion.div>

          {/* Games List */}
          <motion.div variants={itemVariants}>
            <Card className="border-2 border-border/50">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      Recent Games
                    </CardTitle>
                    <CardDescription>Review and analyze your past games</CardDescription>
                  </div>
                  <Link to="/analyze">
                    <Button variant="outline" size="sm" className="gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Analyze All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <Tabs defaultValue="all">
                  <TabsList className="mb-4">
                    <TabsTrigger value="all">All Games</TabsTrigger>
                    <TabsTrigger value="wins">Wins</TabsTrigger>
                    <TabsTrigger value="losses">Losses</TabsTrigger>
                  </TabsList>

                  <TabsContent value="all" className="mt-0">
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-2">
                        {games.length === 0 ? (
                          <div className="text-center py-12 text-muted-foreground">
                            <Play className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No games yet. Start playing to see your history!</p>
                          </div>
                        ) : (
                          games.map((game, index) => {
                            const result = getResultForPlayer(game);
                            return (
                              <motion.div
                                key={game.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="flex items-center justify-between p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all group"
                              >
                                <div className="flex items-center gap-4">
                                  <Badge
                                    variant={
                                      result === 'win' ? 'default' :
                                        result === 'loss' ? 'destructive' : 'secondary'
                                    }
                                    className={`w-16 justify-center ${result === 'win' ? 'bg-green-500 hover:bg-green-600' : ''
                                      }`}
                                  >
                                    {result === 'win' ? 'Win' : result === 'loss' ? 'Loss' : 'Draw'}
                                  </Badge>
                                  <div>
                                    <p className="font-medium flex items-center gap-2">
                                      vs Enma ({game.engineRating})
                                      <Badge variant="outline" className="text-xs capitalize">
                                        {game.engineStyle}
                                      </Badge>
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                      {game.timeControlMinutes}+{game.timeControlIncrement} · {game.resultReason} · {formatDate(game.playedAt)}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Link to={`/analyze?game=${game.id}`}>
                                    <Button variant="ghost" size="icon">
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                  </Link>
                                  <Button variant="ghost" size="icon">
                                    <Download className="h-4 w-4" />
                                  </Button>
                                </div>
                              </motion.div>
                            );
                          })
                        )}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="wins" className="mt-0">
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-2">
                        {games.filter(g => getResultForPlayer(g) === 'win').map((game, index) => (
                          <motion.div
                            key={game.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center justify-between p-4 rounded-xl bg-muted/30"
                          >
                            <div className="flex items-center gap-4">
                              <Badge className="bg-green-500 w-16 justify-center">Win</Badge>
                              <div>
                                <p className="font-medium">vs Enma ({game.engineRating})</p>
                                <p className="text-sm text-muted-foreground">
                                  {game.timeControlMinutes}+{game.timeControlIncrement} · {formatDate(game.playedAt)}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>

                  <TabsContent value="losses" className="mt-0">
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-2">
                        {games.filter(g => getResultForPlayer(g) === 'loss').map((game, index) => (
                          <motion.div
                            key={game.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center justify-between p-4 rounded-xl bg-muted/30"
                          >
                            <div className="flex items-center gap-4">
                              <Badge variant="destructive" className="w-16 justify-center">Loss</Badge>
                              <div>
                                <p className="font-medium">vs Enma ({game.engineRating})</p>
                                <p className="text-sm text-muted-foreground">
                                  {game.timeControlMinutes}+{game.timeControlIncrement} · {formatDate(game.playedAt)}
                                </p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
