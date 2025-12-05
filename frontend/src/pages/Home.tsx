import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TimeControlGrid } from '@/components/TimeControlGrid';
import { Crown, Swords, Brain, Trophy, Users, Zap, BarChart3, Sparkles, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: Swords,
    title: 'Play vs Enma',
    description: 'Challenge our style-based AI opponents from beginner to grandmaster level',
    gradient: 'from-blue-500/20 to-cyan-500/20',
  },
  {
    icon: Brain,
    title: 'Deep Analysis',
    description: 'Analyze your games with powerful MCTS engine evaluation',
    gradient: 'from-purple-500/20 to-pink-500/20',
  },
  {
    icon: Trophy,
    title: 'Track Progress',
    description: 'Monitor your rating and improvement over time',
    gradient: 'from-amber-500/20 to-orange-500/20',
  },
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

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background via-background to-muted/20">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
        </div>

        <div className="container px-4 py-16 md:py-24 max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Hero Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="space-y-8"
            >
              <motion.div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Sparkles className="h-4 w-4" />
                Style-based MCTS Chess Engine
              </motion.div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight">
                Master Chess with
                <span className="block bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                  Enma Engine
                </span>
              </h1>

              <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
                Challenge our intelligent AI opponents with unique playing styles.
                Analyze your games, track your progress, and become a better chess player.
              </p>

              <motion.div
                className="flex flex-wrap gap-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Link to="/play">
                  <Button size="lg" className="gap-2 h-12 px-6 text-base shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                    <Swords className="h-5 w-5" />
                    Play Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/analyze">
                  <Button size="lg" variant="outline" className="gap-2 h-12 px-6 text-base hover:bg-muted/50 transition-all">
                    <BarChart3 className="h-5 w-5" />
                    Analyze Games
                  </Button>
                </Link>
              </motion.div>

              <motion.div
                className="flex items-center gap-8 pt-4 text-sm text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <Users className="h-4 w-4" />
                  <span>Online Now</span>
                </div>
                <div className="flex items-center gap-2">
                  <Crown className="h-4 w-4 text-primary" />
                  <span>Free Forever</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <span>No Signup</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right: Quick Play Grid */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            >
              <Card className="overflow-hidden border-2 border-border/50 bg-card/80 backdrop-blur-sm shadow-2xl">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-secondary/5 border-b border-border/50">
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    Quick Play
                  </CardTitle>
                  <CardDescription>Select time control to start immediately</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <TimeControlGrid />
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container px-4 py-16 border-t border-border/40 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold mb-4">Why Choose Enma?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A modern chess engine built with Monte Carlo Tree Search and style-based AI personalities
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-6"
        >
          {features.map((feature) => (
            <motion.div key={feature.title} variants={itemVariants}>
              <Card className={`relative overflow-hidden group hover:shadow-xl transition-all duration-300 bg-gradient-to-br ${feature.gradient} backdrop-blur-sm border-2 border-border/50 hover:border-primary/30`}>
                <div className="absolute inset-0 bg-gradient-to-br from-background/80 to-background/95" />
                <CardHeader className="relative">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  >
                    <feature.icon className="h-12 w-12 text-primary mb-4" />
                  </motion.div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Bot Styles Section */}
      <section className="container px-4 py-16 max-w-7xl mx-auto">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold mb-4">Choose Your Opponent</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Each bot has a unique playing style to challenge different aspects of your game
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            { name: 'Aggressive', icon: '⚡', desc: 'Attacks and sacrifices for initiative', color: 'from-red-500/20 to-orange-500/20' },
            { name: 'Solid', icon: '🛡️', desc: 'Safe defensive play', color: 'from-blue-500/20 to-cyan-500/20' },
            { name: 'Positional', icon: '🧠', desc: 'Strategic long-term planning', color: 'from-purple-500/20 to-pink-500/20' },
            { name: 'Training', icon: '📚', desc: 'Adjustable strength for learning', color: 'from-green-500/20 to-emerald-500/20' },
          ].map((style) => (
            <motion.div key={style.name} variants={itemVariants}>
              <Card className={`text-center p-6 bg-gradient-to-br ${style.color} border-2 border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 cursor-pointer group`}>
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{style.icon}</div>
                <h3 className="font-bold text-lg mb-1">{style.name}</h3>
                <p className="text-sm text-muted-foreground">{style.desc}</p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
