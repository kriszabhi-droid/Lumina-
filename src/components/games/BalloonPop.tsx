import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, ChevronLeft, Volume2, Star, Gauge } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ALPHABET_DATA, COLORS } from '../../constants/alphabet';
import { AlphabetItem } from '../../types';
import Decorations from '../Decorations';
import { useSettings, Speed, Difficulty } from '../../context/SettingsContext';
import { triggerHaptic } from '../../services/haptics';
import { playSound } from '../../services/audio';

interface Balloon {
  id: number;
  item: AlphabetItem;
  x: number;
  y: number;
  speed: number;
  color: string;
}

export default function BalloonPop({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useSettings();
  const [targetLetter, setTargetLetter] = useState<AlphabetItem | null>(null);
  const [balloons, setBalloons] = useState<Balloon[]>([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameTime, setGameTime] = useState(settings.difficulty === 'EASY' ? 90 : settings.difficulty === 'HARD' ? 45 : 60);
  const [isGameOver, setIsGameOver] = useState(false);
  const gameAreaRef = React.useRef<HTMLDivElement>(null);

  const speedMultiplier = {
    SLOW: 0.2,
    NORMAL: 0.5,
    FAST: 1.0,
  };

  const createBalloon = useCallback((id: number): Balloon => {
    const baseSpeed = Math.random() * 0.25 + 0.15;
    return {
      id: Math.random() + id,
      item: ALPHABET_DATA[Math.floor(Math.random() * ALPHABET_DATA.length)],
      x: Math.random() * 85 + 7.5,
      y: 110,
      speed: baseSpeed * speedMultiplier[settings.speed] * (window.innerHeight < 500 ? 0.7 : 1),
      color: COLORS[Math.floor(Math.random() * COLORS.length)]
    };
  }, [settings.speed]);

  const resetGame = useCallback(() => {
    setScore(0);
    setGameTime(settings.difficulty === 'EASY' ? 90 : settings.difficulty === 'HARD' ? 45 : 60);
    setIsGameOver(false);
    
    const randomTarget = ALPHABET_DATA[Math.floor(Math.random() * ALPHABET_DATA.length)];
    setTargetLetter(randomTarget);
    
    // Adjust density for landscape
    const count = window.innerHeight < 500 ? 6 : 8;
    const initialBalloons = Array.from({ length: count }).map((_, i) => createBalloon(i));
    initialBalloons[0].item = randomTarget;
    initialBalloons[1].item = randomTarget;
    setBalloons(initialBalloons);
  }, [settings.difficulty, createBalloon]);

  // Adjust background swaying based on screen width
  useEffect(() => {
    if (isGameOver) return;
    
    const interval = setInterval(() => {
      setBalloons(prev => {
        const moved = prev.map(b => ({ 
          ...b, 
          y: b.y - b.speed,
          x: b.x + Math.sin((b.y + b.id) * 0.05) * (window.innerWidth < 1000 ? 0.15 : 0.3)
        }));
        const active = moved.filter(b => b.y > -20);
        const count = window.innerHeight < 500 ? 7 : 10;
        if (active.length < count) {
          active.push(createBalloon(Date.now()));
        }
        return active;
      });
    }, 16);

    return () => clearInterval(interval);
  }, [isGameOver, createBalloon]);

  useEffect(() => {
    if (isGameOver || gameTime <= 0) {
      if (!isGameOver && gameTime <= 0) {
        setIsGameOver(true);
        playSound('win');
        if (score > highScore) setHighScore(score);
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      return;
    }

    const timer = setInterval(() => {
      setGameTime(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameTime, isGameOver, score, highScore]);

  const toggleSpeed = () => {
    const speeds: Speed[] = ['SLOW', 'NORMAL', 'FAST'];
    const currentIndex = speeds.indexOf(settings.speed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    updateSettings({ speed: nextSpeed });
    triggerHaptic(settings, 5);
  };

  const toggleDifficulty = () => {
    const diffs: Difficulty[] = ['EASY', 'NORMAL', 'HARD'];
    const currentIndex = diffs.indexOf(settings.difficulty);
    const nextDiff = diffs[(currentIndex + 1) % diffs.length];
    updateSettings({ difficulty: nextDiff });
    triggerHaptic(settings, 10);
  };

  const popBalloon = (balloon: Balloon) => {
    if (isGameOver) return;
    triggerHaptic(settings, 15);

    if (balloon.item.letter === targetLetter?.letter) {
      setScore(s => s + 10);
      playSound('success');
      
      // Subtle particle effect at balloon position
      const rect = gameAreaRef.current?.getBoundingClientRect();
      if (rect) {
        const centerX = (balloon.x / 100) * rect.width + rect.left;
        const centerY = (balloon.y / 100) * rect.height + rect.top;
        
        confetti({
          particleCount: 12,
          spread: 60,
          origin: { 
            x: centerX / window.innerWidth, 
            y: centerY / window.innerHeight 
          },
          colors: ['#FF5252', '#448AFF', '#FFA726', '#4FC3F7', '#FFF176', '#BA68C8'],
          ticks: 40,
          gravity: 1.5,
          scalar: 0.8,
          shapes: ['circle']
        });
      }

      setBalloons(prev => prev.filter(b => b.id !== balloon.id));
    } else {
      setScore(s => Math.max(0, s - 5));
      playSound('error');
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden game-bg flex flex-col">
      <Decorations />
      {/* Header - Compact for landscape */}
      <div className="z-20 p-2 md:p-4 flex justify-between items-center bg-white/70 backdrop-blur-md border-b-2 md:border-b-4 border-sky-200 landscape:py-1">
        <button 
          onClick={onBack}
          className="p-2 md:p-3 bg-white rounded-xl md:rounded-2xl shadow-lg border-b-2 md:border-b-4 border-slate-200 btn-bounce active:scale-90"
        >
          <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 text-sky-500" />
        </button>

        <div className="flex flex-col items-center landscape:flex-row landscape:gap-4 font-display">
          <span className="text-[10px] md:text-sm font-black text-sky-400 uppercase tracking-[0.2em] landscape:hidden sm:landscape:block">Where is...</span>
          <div className="text-3xl md:text-6xl font-black text-sky-500 drop-shadow-[0_2px_2px_rgba(14,165,233,0.1)] flex items-center gap-2 md:gap-4">
            <span className="text-2xl md:text-5xl bg-sky-50 p-2 md:px-4 rounded-2xl md:rounded-3xl border-b-4 border-sky-100">{targetLetter?.letter}</span>
            <span className="text-3xl md:text-5xl">{targetLetter?.icon}</span>
          </div>
        </div>

        <div className="flex gap-2 md:gap-3 items-center scale-90 md:scale-110 font-display">
          <div className="hidden lg:flex flex-col items-center bg-white px-3 py-1 rounded-2xl border-b-2 border-slate-100 shadow-sm mr-2">
             <p className="text-[8px] font-black text-slate-300 uppercase">Target</p>
             <p className="text-sm font-black text-slate-400">{targetLetter?.word}</p>
          </div>
          
          <div className="bg-white px-2 md:px-5 py-1 md:py-2 rounded-xl md:rounded-[24px] border-b-4 border-slate-200 shadow-xl text-center min-w-[60px] md:min-w-[100px]">
             <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</p>
             <p className={`text-base md:text-3xl font-black tabular-nums transition-colors ${gameTime < 10 ? 'text-red-500 animate-pulse' : 'text-sky-500'}`}>{gameTime}s</p>
          </div>
          <div className="bg-white px-2 md:px-5 py-1 md:py-2 rounded-xl md:rounded-[24px] border-b-4 border-amber-300 shadow-xl text-center min-w-[60px] md:min-w-[100px]">
             <p className="text-[8px] md:text-[10px] font-black text-amber-500 uppercase tracking-widest">Score</p>
             <p className="text-base md:text-3xl font-black text-amber-500 tabular-nums">{score}</p>
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div ref={gameAreaRef} className="flex-1 relative cursor-crosshair z-10 landscape:mt-2">
        <AnimatePresence>
          {balloons.map((balloon) => (
            <motion.div
              key={balloon.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: 1, 
                opacity: 1,
                left: `${balloon.x}%`, 
                top: `${balloon.y}%`,
                rotate: Math.sin(balloon.y * 0.1) * 5
              }}
              exit={{ 
                scale: 2, 
                opacity: 0,
                filter: 'brightness(1.5) blur(4px)'
              }}
              transition={{ 
                scale: { type: 'spring', damping: 12, stiffness: 200 },
                left: { type: 'tween', ease: 'linear', duration: 0.016 },
                top: { type: 'tween', ease: 'linear', duration: 0.016 }
              }}
              onClick={() => popBalloon(balloon)}
              className={`absolute w-16 h-20 md:w-24 md:h-32 rounded-[50%] ${balloon.color} flex items-center justify-center cursor-pointer shadow-xl border-2 md:border-4 border-white/30 active:scale-95 transition-transform select-none overflow-hidden`}
              style={{ 
                boxShadow: 'inset -8px -12px 20px rgba(0,0,0,0.2), inset 8px 12px 20px rgba(255,255,255,0.4), 0 10px 30px rgba(0,0,0,0.15)',
                zIndex: Math.floor(balloon.y)
              }}
            >
              {/* Gloss/Gradient effect overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-black/20 pointer-events-none" />
              
              {/* Shine highlight */}
              <div className="absolute top-[10%] left-[15%] w-[30%] h-[20%] bg-white/40 rounded-[50%] blur-[1px] rotate-[-20deg] pointer-events-none" />
              
              {/* Shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer pointer-events-none" />

              <div className="absolute -bottom-1 md:-bottom-2 left-1/2 -translate-x-1/2 w-3 h-2 md:w-4 md:h-3 bg-inherit brightness-90 rounded-sm clip-path-triangle" />
              <div className="absolute top-[100%] left-1/2 -translate-x-1/2 w-0.5 h-16 md:h-24 bg-slate-300/40 origin-top animate-float-slow" />
              
              <span className="text-2xl md:text-4xl font-black text-white drop-shadow-lg select-none z-10">
                {balloon.item.letter}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Game Over Modal */}
      <AnimatePresence>
        {isGameOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-sky-900/40 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-8 max-w-sm w-full shadow-2xl border-b-[12px] border-sky-300 text-center"
            >
              <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-amber-200 shadow-inner">
                <Trophy className="w-12 h-12 text-amber-500 drop-shadow-md" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-2 font-display tracking-tight text-balance">Wow! Awesome!</h2>
              <p className="text-slate-500 mb-8 text-xl font-medium">You popped <span className="text-sky-500 font-black">{score / 10}</span> balloons!</p>
              
              <div className="flex flex-col gap-4">
                <button 
                  onClick={resetGame}
                  className="w-full py-5 bg-sky-500 text-white rounded-3xl font-black text-2xl shadow-[0_8px_0_rgb(14,165,233)] hover:brightness-110 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3 font-display"
                >
                  <RefreshCw className="w-8 h-8" />
                  PLAY AGAIN
                </button>
                <button 
                  onClick={onBack}
                  className="w-full py-4 text-slate-400 rounded-2xl font-black text-lg hover:text-slate-600 transition-colors uppercase tracking-widest"
                >
                  Go back to menu
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
