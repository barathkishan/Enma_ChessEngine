import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { TIME_CONTROLS, useGameStore } from '@/stores/gameStore';
import { useNavigate } from 'react-router-dom';

export function TimeControlGrid() {
  const { setTimeControl, startGame } = useGameStore();
  const navigate = useNavigate();

  const handleSelect = (tc: typeof TIME_CONTROLS[0]) => {
    setTimeControl(tc);
    startGame();
    navigate('/play');
  };

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {TIME_CONTROLS.map((tc, index) => (
        <motion.button
          key={`${tc.minutes}-${tc.increment}`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.03 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleSelect(tc)}
          className={cn(
            'flex flex-col items-center justify-center p-4 sm:p-6 rounded-lg',
            'bg-card hover:bg-accent transition-colors',
            'border border-border/50 hover:border-primary/50'
          )}
        >
          <span className="text-xl sm:text-2xl font-bold text-foreground">
            {tc.minutes}+{tc.increment}
          </span>
          <span className="text-xs sm:text-sm text-muted-foreground mt-1">
            {tc.label}
          </span>
        </motion.button>
      ))}
    </div>
  );
}
