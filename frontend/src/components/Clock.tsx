import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface ClockProps {
  time: number;
  isActive: boolean;
  onTimeUpdate: (time: number) => void;
  onFlag: () => void;
  playerName?: string;
  isPlayer?: boolean;
  isThinking?: boolean;
}

export function Clock({
  time,
  isActive,
  onTimeUpdate,
  onFlag,
  playerName = 'Player',
  isPlayer = false,
  isThinking = false
}: ClockProps) {
  const [displayTime, setDisplayTime] = useState(time);
  const lastTickRef = useRef<number>(0);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    setDisplayTime(time);
  }, [time]);

  useEffect(() => {
    if (!isActive) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      // Sync final time when stopping
      onTimeUpdate(displayTime);
      return;
    }

    lastTickRef.current = performance.now();

    const tick = (now: number) => {
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setDisplayTime((prev) => {
        const newTime = Math.max(0, prev - delta);
        if (newTime <= 0) {
          onFlag();
          return 0;
        }
        return newTime;
      });

      animationRef.current = requestAnimationFrame(tick);
    };

    animationRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, onFlag]); // Removed onTimeUpdate from dependencies to avoid loop, and removed it from tick

  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes < 1 && ms < 60000) {
      const tenths = Math.floor((ms % 1000) / 100);
      return `${seconds}.${tenths}`;
    }

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const isLowTime = displayTime < 30000;
  const isCritical = displayTime < 10000;

  return (
    <motion.div
      className={cn(
        'flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300',
        'shadow-md',
        isActive
          ? 'bg-primary text-primary-foreground shadow-primary/25'
          : 'bg-card border border-border',
        isCritical && isActive && 'bg-destructive animate-pulse shadow-destructive/50',
        isLowTime && isActive && !isCritical && 'bg-yellow-600 shadow-yellow-600/25'
      )}
      initial={{ opacity: 0, y: isPlayer ? 10 : -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-3">
        <div className={cn(
          'w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold',
          isPlayer ? 'bg-primary/20' : 'bg-muted',
          isActive && 'bg-primary-foreground/20'
        )}>
          {isPlayer ? '👤' : '🤖'}
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-medium">{playerName}</span>
          {isThinking && !isPlayer && (
            <motion.div
              className="flex items-center gap-1 text-xs opacity-75"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>Thinking...</span>
            </motion.div>
          )}
        </div>
      </div>
      <motion.span
        className={cn(
          'font-mono text-3xl font-bold tabular-nums',
          isCritical && isActive && 'text-destructive-foreground'
        )}
        key={formatTime(displayTime)}
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.1 }}
      >
        {formatTime(displayTime)}
      </motion.span>
    </motion.div>
  );
}
