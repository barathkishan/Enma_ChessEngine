import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Swords, Zap, Shield, Brain, GraduationCap, Play } from 'lucide-react';
import { useGameStore, TIME_CONTROLS, type BotStyle } from '@/stores/gameStore';
import { cn } from '@/lib/utils';

const botStyles: { value: BotStyle; label: string; icon: typeof Swords; description: string }[] = [
  { value: 'aggressive', label: 'Aggressive', icon: Zap, description: 'Attacks and sacrifices' },
  { value: 'solid', label: 'Solid', icon: Shield, description: 'Safe and defensive' },
  { value: 'positional', label: 'Positional', icon: Brain, description: 'Strategic play' },
  { value: 'training', label: 'Training', icon: GraduationCap, description: 'Learn from mistakes' },
];

const getRatingLabel = (rating: number) => {
  if (rating < 1000) return 'Beginner';
  if (rating < 1400) return 'Club Player';
  if (rating < 1800) return 'Intermediate';
  if (rating < 2200) return 'Expert';
  if (rating < 2600) return 'Master';
  return 'Grandmaster';
};

export function PreGameSetup() {
  const {
    engineConfig,
    setEngineConfig,
    playerColor,
    setPlayerColor,
    timeControl,
    setTimeControl,
    startGame,
  } = useGameStore();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-2xl mx-auto space-y-6"
    >
      {/* Bot Rating */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center justify-between">
            <span>Bot Strength</span>
            <span className="text-primary">{engineConfig.rating} · {getRatingLabel(engineConfig.rating)}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Slider
            value={[engineConfig.rating]}
            onValueChange={([v]) => setEngineConfig({ ...engineConfig, rating: v })}
            min={800}
            max={3000}
            step={50}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>800</span>
            <span>3000</span>
          </div>
        </CardContent>
      </Card>

      {/* Bot Style */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Playing Style</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {botStyles.map((style) => (
              <Button
                key={style.value}
                variant={engineConfig.style === style.value ? 'default' : 'outline'}
                className={cn(
                  'h-auto flex-col gap-1 py-3',
                  engineConfig.style === style.value && 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                )}
                onClick={() => setEngineConfig({ ...engineConfig, style: style.value })}
              >
                <style.icon className="h-5 w-5" />
                <span className="text-xs">{style.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Color Selection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Your Color</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={playerColor}
            onValueChange={(v) => setPlayerColor(v as 'white' | 'black' | 'random')}
            className="flex gap-4"
          >
            {[
              { value: 'white', label: 'White' },
              { value: 'black', label: 'Black' },
              { value: 'random', label: 'Random' },
            ].map((option) => (
              <div key={option.value} className="flex items-center gap-2">
                <RadioGroupItem value={option.value} id={option.value} />
                <Label htmlFor={option.value} className="cursor-pointer">{option.label}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Time Control */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Time Control</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2">
            {TIME_CONTROLS.map((tc) => (
              <Button
                key={`${tc.minutes}-${tc.increment}`}
                variant={timeControl.minutes === tc.minutes && timeControl.increment === tc.increment ? 'default' : 'outline'}
                size="sm"
                className="text-xs"
                onClick={() => setTimeControl(tc)}
              >
                {tc.minutes}+{tc.increment}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Start Button */}
      <Button
        size="lg"
        className="w-full h-14 text-lg gap-2"
        onClick={startGame}
      >
        <Play className="h-5 w-5" />
        Start Game
      </Button>
    </motion.div>
  );
}
