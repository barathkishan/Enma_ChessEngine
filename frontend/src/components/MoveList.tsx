import { ScrollArea } from '@/components/ui/scroll-area';
import { useGameStore } from '@/stores/gameStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';

export function MoveList() {
  const { history } = useGameStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  const movePairs: { number: number; white: string; black?: string }[] = [];
  for (let i = 0; i < history.length; i += 2) {
    movePairs.push({
      number: Math.floor(i / 2) + 1,
      white: history[i],
      black: history[i + 1],
    });
  }

  // Auto-scroll to latest move
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history.length]);

  if (history.length === 0) {
    return (
      <div className="flex items-center justify-center h-[280px] text-muted-foreground text-sm">
        <div className="text-center">
          <div className="text-4xl mb-2">♟</div>
          <p>No moves yet</p>
          <p className="text-xs opacity-60">Make the first move to begin</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[280px]" ref={scrollRef}>
      <div className="space-y-0.5 p-1">
        <AnimatePresence initial={false}>
          {movePairs.map((pair, index) => (
            <motion.div
              key={pair.number}
              initial={{ opacity: 0, x: -10, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              transition={{
                duration: 0.2,
                delay: index === movePairs.length - 1 ? 0 : 0,
                ease: 'easeOut'
              }}
              className="grid grid-cols-[2.5rem_1fr_1fr] gap-2 text-sm py-1.5 px-2 rounded-lg hover:bg-muted/70 transition-colors group"
            >
              <span className="text-muted-foreground/70 text-xs font-medium pt-0.5">
                {pair.number}.
              </span>
              <motion.span
                className="font-mono font-medium hover:text-primary cursor-pointer transition-colors"
                whileHover={{ scale: 1.02 }}
              >
                {pair.white}
              </motion.span>
              {pair.black ? (
                <motion.span
                  className="font-mono font-medium text-muted-foreground hover:text-primary cursor-pointer transition-colors"
                  whileHover={{ scale: 1.02 }}
                >
                  {pair.black}
                </motion.span>
              ) : (
                <span className="opacity-0">...</span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ScrollArea>
  );
}
