import { AnimatePresence, motion } from 'framer-motion';
import { PreGameSetup } from '@/components/PreGameSetup';
import { LiveGame } from '@/components/LiveGame';
import { useGameStore } from '@/stores/gameStore';

export default function Play() {
  const { gameState } = useGameStore();

  return (
    <motion.div
      className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-background via-background to-muted/30"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="container px-4 py-8 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          {gameState === 'setup' ? (
            <motion.div
              key="setup"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <div className="text-center mb-8">
                <motion.h1
                  className="text-4xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  Play Against Enma
                </motion.h1>
                <motion.p
                  className="text-muted-foreground mt-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  Configure your opponent and start a new game
                </motion.p>
              </div>
              <PreGameSetup />
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <LiveGame />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
