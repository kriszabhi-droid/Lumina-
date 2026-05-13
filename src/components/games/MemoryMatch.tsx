import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, ChevronLeft, Star, Volume2, Gauge, Clock } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ALPHABET_DATA } from '../../constants/alphabet';
import { AlphabetItem } from '../../types';
import Decorations from '../Decorations';
import { useSettings } from '../../context/SettingsContext';
import { triggerHaptic } from '../../services/haptics';
import { playSound } from '../../services/audio';

interface Card {
  id: string;
  item: AlphabetItem;
  variant: 'letter' | 'icon';
  isFlipped: boolean;
  isMatched: boolean;
}

export default function MemoryMatch({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useSettings();
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<Card[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [timeLeft, setTimeLeft] = useState(settings.difficulty === 'EASY' ? 120 : settings.difficulty === 'HARD' ? 45 : 60);
  const [isGameOver, setIsGameOver] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleDifficulty = () => {
    const nextDiff = settings.difficulty === 'EASY' ? 'NORMAL' : settings.difficulty === 'NORMAL' ? 'HARD' : 'EASY';
    updateSettings({ difficulty: nextDiff });
  };

  useEffect(() => {
    initializeGame();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [settings.difficulty]);

  const initializeGame = () => {
    // Pick 6 random letters
    const alphabet = [...ALPHABET_DATA].sort(() => Math.random() - 0.5).slice(0, 6);
    
    const gameCards: Card[] = [];
    alphabet.forEach((item) => {
      // One card is the letter
      gameCards.push({
        id: `${item.letter}-text`,
        item,
        variant: 'letter',
        isFlipped: false,
        isMatched: false,
      });
      // One card is the icon
      gameCards.push({
        id: `${item.letter}-icon`,
        item,
        variant: 'icon',
        isFlipped: false,
        isMatched: false,
      });
    });

    setCards(gameCards.sort(() => Math.random() - 0.5));
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setIsWon(false);
    setIsGameOver(false);
    setTimeLeft(settings.difficulty === 'EASY' ? 120 : settings.difficulty === 'HARD' ? 45 : 60);

    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsGameOver(true);
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const handleCardClick = (card: Card) => {
    if (isWon || isGameOver || flippedCards.length === 2 || card.isFlipped || card.isMatched) return;

    if (card.variant === 'letter') speak(card.item.letter);
    else speak(card.item.word);

    triggerHaptic(settings, 10);
    playSound('click');

    const newCards = cards.map((c) => 
      c.id === card.id ? { ...c, isFlipped: true } : c
    );
    setCards(newCards);

    const newFlipped = [...flippedCards, card];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      if (newFlipped[0].item.letter === newFlipped[1].item.letter) {
        // Match!
        playSound('success');
        triggerHaptic(settings, [20, 30, 20]);
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.item.letter === newFlipped[0].item.letter ? { ...c, isMatched: true } : c
          ));
          setMatches(m => {
            const next = m + 1;
            if (next === 6) {
              setIsWon(true);
              playSound('win');
              if (timerRef.current) clearInterval(timerRef.current);
              confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.6 },
                colors: ['#10b981', '#fbbf24', '#3b82f6']
              });
            }
            return next;
          });
          setFlippedCards([]);
        }, 600);
      } else {
        // No match
        playSound('error');
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === newFlipped[0].id || c.id === newFlipped[1].id ? { ...c, isFlipped: false } : c
          ));
          setFlippedCards([]);
        }, 1200);
      }
    }
  };

  return (
    <div className="relative h-screen w-full game-bg flex flex-col p-2 md:p-4 overflow-hidden">
      <Decorations opacity={0.1} />
      {/* Header - Compact for landscape */}
      <div className="flex justify-between items-center mb-4 md:mb-8 z-10 landscape:mb-2">
        <button 
          onClick={onBack}
          className="p-2 md:p-3 bg-white rounded-xl md:rounded-2xl shadow-lg border-b-2 md:border-b-4 border-slate-200 btn-bounce"
        >
          <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 text-emerald-500" />
        </button>

        <div className="flex bg-white px-2 md:px-6 py-1 md:py-2 rounded-xl md:rounded-3xl border-b-2 md:border-b-4 border-slate-100 shadow-xl items-center gap-2 md:gap-4 scale-75 sm:scale-90 md:scale-100 landscape:scale-[0.8] landscape:origin-center">
          <button 
            onClick={toggleDifficulty}
            className="flex flex-col items-center bg-emerald-50 px-2 md:px-3 py-1 rounded-xl border-b-2 border-emerald-100 min-w-[50px] md:min-w-[70px] hover:brightness-95 transition-all outline-none"
          >
             <p className="text-[7px] md:text-[9px] font-black text-emerald-400 uppercase">Mode</p>
             <div className="flex items-center gap-1">
               <Gauge className={`w-3 h-3 md:w-4 md:h-4 ${settings.difficulty === 'HARD' ? 'text-red-500' : 'text-emerald-500'}`} />
               <p className={`text-[8px] md:text-[10px] font-black uppercase ${settings.difficulty === 'HARD' ? 'text-red-500' : 'text-emerald-500'}`}>
                 {settings.difficulty}
               </p>
             </div>
          </button>
          <div className="hidden sm:block h-6 md:h-8 w-px bg-slate-100" />
          <div className="text-center min-w-[35px] md:min-w-[40px]">
             <div className="flex items-center gap-1 justify-center">
               <Clock className="w-2 h-2 md:w-3 md:h-3 text-slate-400" />
               <p className="text-[7px] md:text-[10px] font-black text-slate-400 uppercase">Timer</p>
             </div>
             <p className={`text-lg md:text-2xl font-black ${timeLeft < 10 ? 'text-red-500' : 'text-slate-700'}`}>{timeLeft}s</p>
          </div>
          <div className="h-6 md:h-8 w-px bg-slate-100" />
          <div className="text-center min-w-[35px] md:min-w-[40px]">
             <p className="text-[7px] md:text-[10px] font-black text-slate-400 uppercase">Moves</p>
             <p className="text-lg md:text-2xl font-black text-emerald-500">{moves}</p>
          </div>
        </div>
      </div>

      {/* Grid - Adaptive for landscape */}
      <div className="flex-1 max-w-5xl mx-auto w-full grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4 items-center justify-center z-10 pb-4 landscape:grid-cols-6 landscape:gap-1.5 md:landscape:gap-3">
        {cards.map((card) => (
          <motion.div
            key={card.id}
            layout
            whileHover={{ 
              scale: 1.05, 
              rotateX: 10,
              z: 50,
              transition: { duration: 0.2 } 
            }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleCardClick(card)}
            className="relative perspective-1000 aspect-square cursor-pointer touch-none"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <AnimatePresence mode='wait'>
              {!card.isFlipped && !card.isMatched ? (
                <motion.div
                  key="back"
                  initial={{ rotateY: 180, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: 180, opacity: 0 }}
                  className="w-full h-full bg-emerald-400 rounded-3xl border-b-8 border-emerald-600 flex items-center justify-center text-white shadow-xl glass-reflection"
                >
                  <div className="absolute inset-2 border-4 border-white/20 rounded-2xl" />
                  <Star className="w-12 h-12 text-emerald-200 fill-emerald-200 drop-shadow-lg" />
                </motion.div>
              ) : (
                <motion.div
                  key="front"
                  initial={{ rotateY: -180, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: -180, opacity: 0 }}
                  className={`w-full h-full rounded-3xl border-b-8 flex items-center justify-center bg-white shadow-2xl ${
                    card.isMatched ? 'border-amber-400 shadow-amber-100' : 'border-slate-200'
                  }`}
                >
                  <div className="absolute inset-0 glass-reflection opacity-30 pointer-events-none rounded-3xl" />
                  <span className={`text-6xl drop-shadow-sm ${card.variant === 'letter' ? 'font-black text-emerald-500' : ''}`}>
                    {card.variant === 'letter' ? card.item.letter : card.item.icon}
                  </span>
                  {card.isMatched && (
                    <motion.div 
                      initial={{ scale: 0, rotate: -45 }} 
                      animate={{ scale: 1, rotate: 0 }}
                      className="absolute -top-3 -right-3 bg-amber-400 rounded-full p-2 shadow-lg border-2 border-white"
                    >
                      <Star className="w-6 h-6 text-white fill-white" />
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Victory/Game Over Modal */}
      <AnimatePresence>
        {(isWon || isGameOver) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-emerald-950/40 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-8 max-w-sm w-full shadow-2xl border-b-[12px] border-emerald-300 text-center"
            >
              <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-amber-200">
                {isWon ? <Trophy className="w-12 h-12 text-amber-500" /> : <Star className="w-12 h-12 text-slate-400" />}
              </div>
              <h2 className="text-4xl font-black text-slate-800 mb-2 font-display">
                {isWon ? 'Brilliant!' : 'Time Up!'}
              </h2>
              <p className="text-slate-500 mb-6 text-lg">
                {isWon ? `You found all pairs in ${moves} moves!` : `You found ${matches} pairs!`}
              </p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={initializeGame}
                  className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-xl shadow-[0_6px_0_rgb(16,185,129)] hover:brightness-110 active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-6 h-6" />
                  PLAY AGAIN
                </button>
                <button 
                  onClick={onBack}
                  className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-lg hover:bg-slate-200 transition-colors"
                >
                  GO MENU
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
