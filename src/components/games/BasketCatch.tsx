import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, ChevronLeft, Volume2, Star, ShoppingBasket, Gauge } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ALPHABET_DATA } from '../../constants/alphabet';
import { AlphabetItem } from '../../types';
import Decorations from '../Decorations';
import { useSettings, Speed, Difficulty } from '../../context/SettingsContext';
import { triggerHaptic } from '../../services/haptics';

interface FallingItem {
  id: number;
  item: AlphabetItem;
  x: number;
  y: number;
  speed: number;
}

export default function BasketCatch({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useSettings();
  const [score, setScore] = useState(0);
  const [targetItem, setTargetItem] = useState<AlphabetItem>(ALPHABET_DATA[0]);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [basketX, setBasketX] = useState(50); // percentage
  const [isGameOver, setIsGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(settings.difficulty === 'EASY' ? 90 : settings.difficulty === 'HARD' ? 45 : 60);
  
  const speedMultiplier = {
    SLOW: 0.4,
    NORMAL: 0.8,
    FAST: 1.4,
  };

  const requestRef = useRef<number>(null);
  const gameAreaRef = useRef<HTMLDivElement>(null);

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

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const nextTarget = useCallback(() => {
    const next = ALPHABET_DATA[Math.floor(Math.random() * ALPHABET_DATA.length)];
    setTargetItem(next);
    speak(`Catch the ${next.letter}`);
  }, []);

  const spawnItem = useCallback(() => {
    const randomItem = ALPHABET_DATA[Math.floor(Math.random() * ALPHABET_DATA.length)];
    const newItem: FallingItem = {
      id: Math.random(),
      item: randomItem,
      x: Math.random() * 80 + 10,
      y: -10,
      speed: (Math.random() * 0.8 + 0.6) * speedMultiplier[settings.speed],
    };
    setItems(prev => [...prev, newItem]);
  }, [settings.speed]);

  useEffect(() => {
    if (isGameOver) return;
    
    const spawnTimer = setInterval(spawnItem, settings.speed === 'FAST' ? 1800 : settings.speed === 'NORMAL' ? 2500 : 3500);
    const gameTimer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(spawnTimer);
      clearInterval(gameTimer);
    };
  }, [isGameOver, spawnItem]);

  const updateItems = useCallback(() => {
    setItems(prev => {
      const nextItems = prev.map(item => ({ ...item, y: item.y + item.speed }));
      
      // Check collisions with basket
      // Basket is at bottom ~85-90%
      // basketX is the center
      const basketWidth = 20; // %
      const basketY = 85; 

      const filtered = nextItems.filter(item => {
        // Collision check
        if (item.y > basketY - 5 && item.y < basketY + 5) {
          if (Math.abs(item.x - basketX) < basketWidth / 2) {
            // Caught!
            triggerHaptic(settings, 20);
            if (item.item.letter === targetItem.letter) {
              setScore(s => s + 10);
              confetti({
                particleCount: 20,
                spread: 30,
                origin: { x: basketX / 100, y: 0.85 }
              });
              nextTarget();
              return false; // remove from screen
            } else {
              setScore(s => Math.max(0, s - 5));
              return false;
            }
          }
        }
        return item.y < 110; // keep if not fallen off
      });

      return filtered;
    });

    if (!isGameOver) {
      requestRef.current = requestAnimationFrame(updateItems);
    }
  }, [basketX, targetItem, isGameOver, nextTarget]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(updateItems);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [updateItems]);

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!gameAreaRef.current) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setBasketX(Math.max(10, Math.min(90, percentage)));
  };

  const startLevel = () => {
    setScore(0);
    setTimeLeft(60);
    setIsGameOver(false);
    setItems([]);
    nextTarget();
  };

  useEffect(() => {
    startLevel();
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden game-bg flex flex-col">
      <Decorations opacity={0.1} />
      
      {/* Header - Adaptive for landscape */}
      <div className="z-20 p-2 md:p-4 flex justify-between items-center bg-white/50 backdrop-blur-sm border-b-2 md:border-b-4 border-sky-200 landscape:py-1">
        <button 
          onClick={onBack}
          className="p-2 md:p-3 bg-white rounded-xl md:rounded-2xl shadow-lg border-b-2 md:border-b-4 border-slate-200 btn-bounce"
        >
          <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 text-slate-600" />
        </button>

        <div className="flex bg-white px-2 md:px-6 py-1 md:py-2 rounded-xl md:rounded-3xl border-b-2 md:border-b-4 border-slate-100 shadow-xl items-center gap-2 md:gap-4 scale-75 sm:scale-90 md:scale-100 landscape:scale-[0.8] landscape:origin-center">
          <button 
            onClick={toggleSpeed}
            className="flex flex-col items-center bg-sky-50 px-2 md:px-3 py-1 rounded-xl border-b-2 border-sky-100 min-w-[50px] md:min-w-[70px] hover:brightness-95 transition-all"
          >
             <p className="text-[7px] md:text-[9px] font-black text-sky-400 uppercase">Speed</p>
             <div className="flex items-center gap-1">
               <Gauge className={`w-3 h-3 md:w-4 md:h-4 ${settings.speed === 'FAST' ? 'text-red-500' : settings.speed === 'NORMAL' ? 'text-sky-500' : 'text-emerald-500'}`} />
               <p className={`text-[8px] md:text-[10px] font-black uppercase ${settings.speed === 'FAST' ? 'text-red-500' : settings.speed === 'NORMAL' ? 'text-sky-500' : 'text-emerald-500'}`}>
                 {settings.speed}
               </p>
             </div>
          </button>
          <div className="hidden sm:block h-6 md:h-8 w-px bg-slate-100" />
          <div className="text-center min-w-[35px] md:min-w-[40px]">
             <p className="text-[7px] md:text-[10px] font-black text-slate-400 uppercase">Target</p>
             <p className="text-lg md:text-2xl font-black text-sky-500">{targetItem.letter}</p>
          </div>
          <div className="h-6 md:h-8 w-px bg-slate-100" />
          <div className="text-center min-w-[35px] md:min-w-[40px]">
             <p className="text-[7px] md:text-[10px] font-black text-slate-400 uppercase">Score</p>
             <p className="text-lg md:text-2xl font-black text-amber-500">{score}</p>
          </div>
          <div className="h-6 md:h-8 w-px bg-slate-100" />
          <div className="text-center min-w-[35px] md:min-w-[40px]">
             <p className="text-[7px] md:text-[10px] font-black text-slate-400 uppercase">Time</p>
             <p className={`text-lg md:text-2xl font-black ${timeLeft < 10 ? 'text-red-500' : 'text-emerald-500'}`}>{timeLeft}s</p>
          </div>
        </div>

        <button 
          onClick={() => speak(targetItem.word)}
          className="p-2 md:p-3 bg-white rounded-xl md:rounded-2xl shadow-lg border-b-2 md:border-b-4 border-slate-200 text-sky-500 btn-bounce"
        >
          <Volume2 className="w-6 h-6 md:w-8 md:h-8" />
        </button>
      </div>

      {/* Game Area */}
      <div 
        ref={gameAreaRef}
        onMouseMove={handleMouseMove}
        onTouchMove={handleMouseMove}
        className="flex-1 relative cursor-none z-10 touch-none landscape:mt-2"
      >
        <AnimatePresence>
          {items.map(item => (
            <motion.div
              key={item.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute select-none flex flex-col items-center"
              style={{ 
                left: `${item.x}%`, 
                top: `${item.y}%`,
                transform: 'translateX(-50%)'
              }}
            >
               <span className="text-5xl md:text-8xl drop-shadow-md">{item.item.icon}</span>
               <span className="text-sm md:text-xl font-black text-slate-800 bg-white/90 rounded-full px-2 md:px-3 py-0.5 md:py-1 shadow-sm -mt-2 border border-slate-100">
                 {item.item.letter}
               </span>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Basket - Smaller in landscape */}
        <motion.div
          animate={{ x: `${basketX}%` }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="absolute bottom-[10%] -translate-x-1/2 flex flex-col items-center"
        >
          <div className="relative group">
            <ShoppingBasket className="w-20 h-16 md:w-32 md:h-24 text-amber-700 drop-shadow-2xl fill-amber-700/20 transition-transform group-active:scale-110" />
            <div className="absolute top-0 left-0 right-0 h-1/2 overflow-hidden pointer-events-none">
            </div>
          </div>
          <div className="w-16 md:w-24 h-2 md:h-4 bg-black/5 rounded-full blur-sm -mt-1 md:-mt-2" />
        </motion.div>
      </div>

      {/* Game Over Modal */}
      <AnimatePresence>
        {isGameOver && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-sky-500/90 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.5, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[60px] p-12 text-center shadow-2xl max-w-sm w-full border-b-[16px] border-slate-200"
            >
              <Trophy className="w-24 h-24 text-amber-400 mx-auto mb-6" />
              <h2 className="text-5xl font-black text-slate-800 mb-2">TIME UP!</h2>
              <p className="text-2xl font-bold text-slate-400 mb-8 uppercase tracking-widest">Score: {score}</p>
              
              <div className="flex flex-col gap-4">
                <button 
                  onClick={startLevel}
                  className="w-full py-6 bg-emerald-500 rounded-3xl text-white text-2xl font-black shadow-lg border-b-8 border-emerald-700 hover:brightness-110 btn-bounce flex items-center justify-center gap-4"
                >
                  <RefreshCw className="w-8 h-8" />
                  PLAY AGAIN
                </button>
                <button 
                  onClick={onBack}
                  className="w-full py-6 bg-white rounded-3xl text-slate-600 text-2xl font-black shadow-lg border-b-8 border-slate-200 hover:bg-slate-50 btn-bounce"
                >
                  MENU
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
