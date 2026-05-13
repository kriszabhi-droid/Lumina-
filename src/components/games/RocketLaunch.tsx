import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, ChevronLeft, Rocket, Star, Sparkles, Gauge } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ALPHABET_DATA } from '../../constants/alphabet';
import Decorations from '../Decorations';
import { useSettings, Speed, Difficulty } from '../../context/SettingsContext';
import { triggerHaptic } from '../../services/haptics';

export default function RocketLaunch({ onBack }: { onBack: () => void }) {
  const { settings, updateSettings } = useSettings();
  const [currentLevel, setCurrentLevel] = useState(0);
  const [fuel, setFuel] = useState<string[]>([]);
  const [isLaunching, setIsLaunching] = useState(false);
  const [showWin, setShowWin] = useState(false);
  
  // Each level requires 3-5 letters
  const levels = [
    { target: ['A', 'B', 'C'], name: 'Moon Mission' },
    { target: ['D', 'E', 'F', 'G'], name: 'Mars Explorer' },
    { target: ['H', 'I', 'J', 'K', 'L'], name: 'Jupiter Journey' },
    { target: ['M', 'N', 'O', 'P', 'Q', 'R'], name: 'Saturn Safari' },
  ];

  const currentLevelData = levels[currentLevel % levels.length];
  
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
    setFuel([]);
    triggerHaptic(settings, 10);
  };

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const handleLetterClick = (letter: string) => {
    if (isLaunching) return;

    const nextNeeded = currentLevelData.target[fuel.length];
    
    if (letter === nextNeeded) {
      triggerHaptic(settings, 15);
      setFuel(prev => [...prev, letter]);
      speak(letter);
      
      if (fuel.length + 1 === currentLevelData.target.length) {
        handleLaunch();
      }
    } else {
      speak(`Try again! We need ${nextNeeded}`);
    }
  };

  const handleLaunch = async () => {
    setIsLaunching(true);
    triggerHaptic(settings, [100, 50, 100, 50, 100]);
    speak("Fuel complete! Ignition! Blast off!");
    
    await new Promise(resolve => setTimeout(resolve, 4000));
    
    confetti({
      particleCount: 200,
      spread: 160,
      origin: { y: 0.3 },
      colors: ['#38bdf8', '#f59e0b', '#ef4444', '#ffffff']
    });
    
    setShowWin(true);
  };

  const nextLevel = () => {
    setCurrentLevel(prev => prev + 1);
    setFuel([]);
    setIsLaunching(false);
    setShowWin(false);
    speak(`Mission Successful! Next: ${levels[(currentLevel + 1) % levels.length].name}`);
  };

  // Get random letters including targets
  const options = React.useMemo(() => {
    const targets = currentLevelData.target;
    // Difficulty adds more distractors
    const count = settings.difficulty === 'HARD' ? 18 : settings.difficulty === 'NORMAL' ? 12 : 8;
    const others = ALPHABET_DATA
      .map(d => d.letter)
      .filter(l => !targets.includes(l))
      .sort(() => 0.5 - Math.random())
      .slice(0, Math.max(0, count - targets.length));
    
    return [...targets, ...others].sort(() => 0.5 - Math.random());
  }, [currentLevel, settings.difficulty]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0A0F1E] flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_100%)] from-sky-500/10 to-transparent" />
      <Decorations opacity={0.05} />
      
      {/* Stars background */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(80)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              opacity: [0.1, 0.8, 0.1],
              scale: [1, 1.5, 1],
              y: isLaunching ? [0, 1000] : 0
            }}
            transition={{ 
              opacity: { duration: Math.random() * 3 + 2, repeat: Infinity },
              y: { 
                 duration: settings.speed === 'FAST' ? 1 : settings.speed === 'NORMAL' ? 2 : 4, 
                 ease: "linear", 
                 repeat: isLaunching ? Infinity : 0 
              }
            }}
            className="absolute bg-white rounded-full"
            style={{
              width: Math.random() * 2 + 1 + 'px',
              height: Math.random() * 2 + 1 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%'
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="z-20 p-2 md:p-6 flex justify-between items-center bg-black/20 backdrop-blur-sm border-b border-white/5 scale-90 md:scale-100">
        <button 
          onClick={onBack}
          className="p-2 md:p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 text-white transition-all shadow-xl"
        >
          <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
        </button>

        <div className="text-center">
          <h2 className="text-sky-400 text-xl md:text-3xl font-black tracking-[0.1em] md:tracking-[0.2em] uppercase drop-shadow-[0_0_15px_rgba(56,189,248,0.3)]">
            {currentLevelData.name}
          </h2>
          <div className="flex gap-2 md:gap-3 justify-center mt-2 md:mt-3">
            {currentLevelData.target.map((l, i) => (
              <motion.div 
                key={i}
                initial={false}
                animate={fuel.includes(l) ? { scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] } : {}}
                className={`w-8 h-8 md:w-12 md:h-12 rounded-lg md:rounded-xl border flex items-center justify-center font-black text-sm md:text-xl transition-all duration-500 ${
                  fuel.includes(l) 
                    ? 'bg-sky-500 border-sky-300 text-white shadow-[0_0_20px_rgba(56,189,248,0.6)]' 
                    : 'bg-white/5 border-white/10 text-white/20'
                }`}
              >
                {l}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={toggleSpeed}
            className="flex flex-col items-center bg-white/5 px-2 md:px-3 py-1 rounded-xl border border-white/10 min-w-[50px] md:min-w-[70px] hover:bg-white/10 transition-all text-white"
          >
             <p className="text-[7px] md:text-[9px] font-black text-sky-400/60 uppercase">Speed</p>
             <div className="flex items-center gap-1">
               <Gauge className={`w-3 h-3 md:w-4 md:h-4 ${settings.speed === 'FAST' ? 'text-red-500' : 'text-sky-400'}`} />
               <p className={`text-[8px] md:text-[10px] font-black uppercase ${settings.speed === 'FAST' ? 'text-red-500' : 'text-sky-400'}`}>
                 {settings.speed}
               </p>
             </div>
          </button>
          <button 
            onClick={toggleDifficulty}
            className="flex flex-col items-center bg-white/5 px-2 md:px-3 py-1 rounded-xl border border-white/10 min-w-[50px] md:min-w-[70px] hover:bg-white/10 transition-all text-white"
          >
             <p className="text-[7px] md:text-[9px] font-black text-amber-400/60 uppercase">Mode</p>
             <div className="flex items-center gap-1">
               <Trophy className={`w-3 h-3 md:w-4 md:h-4 ${settings.difficulty === 'HARD' ? 'text-amber-500' : 'text-slate-400'}`} />
               <p className={`text-[8px] md:text-[10px] font-black uppercase ${settings.difficulty === 'HARD' ? 'text-amber-500' : 'text-slate-400'}`}>
                 {settings.difficulty}
               </p>
             </div>
          </button>
        </div>
      </div>

      {/* Game Area */}
      <div className="flex-1 relative flex flex-col items-center justify-end pb-32">
        {/* Rocket Container with Screen Shake */}
        <motion.div
           animate={isLaunching ? {
             x: [0, -2, 2, -2, 2, 0],
             y: [0, -1, 1, -1, 1, 0]
           } : {}}
           transition={{ duration: 0.1, repeat: 40 }}
           className="relative z-10"
        >
          <motion.div
            animate={isLaunching ? {
              y: [0, -1500],
            } : {
              y: [0, -20, 0],
            }}
            transition={isLaunching ? {
              y: { duration: 4, ease: "easeIn" },
            } : {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="relative"
          >
            <Rocket className="w-56 h-56 text-sky-400 drop-shadow-[0_0_40px_rgba(56,189,248,0.4)] fill-sky-400/20" />
            
            {/* Engine Glow */}
            <div className={`absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-sky-500/20 blur-2xl rounded-full transition-opacity duration-1000 ${isLaunching ? 'opacity-100' : 'opacity-0'}`} />

            {/* Launch Flame/Trail */}
            {isLaunching && (
              <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <motion.div
                  animate={{ 
                    height: [60, 200, 120, 240, 100],
                    width: [30, 50, 30, 60, 30],
                    opacity: [0.8, 1, 0.8] 
                  }}
                  transition={{ duration: 0.1, repeat: Infinity }}
                  className="bg-gradient-to-t from-transparent via-sky-400 to-white blur-md rounded-full shadow-[0_0_40px_white]"
                />
                <motion.div
                   animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 2, 1] }}
                   transition={{ duration: 0.2, repeat: Infinity }}
                   className="w-32 h-32 bg-sky-500/30 blur-3xl rounded-full -mt-20"
                />
              </div>
            )}
          </motion.div>
        </motion.div>

        {/* Launch Pad */}
        <div className="relative">
          <div className="w-80 h-10 bg-gradient-to-b from-slate-700 to-slate-900 rounded-[100%] border-b shadow-2xl border-white/10" />
          <div className="absolute -bottom-4 left-0 right-0 h-16 bg-black/40 blur-xl rounded-[100%]" />
        </div>
      </div>

      {/* Letter Options */}
      <div className="bg-[#12182B]/80 backdrop-blur-2xl border-t border-white/10 p-4 md:p-10 z-20 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
        <div className="max-w-5xl mx-auto flex flex-wrap justify-center gap-2 md:gap-5">
          {options.map((letter) => (
            <motion.button
              key={letter}
              whileHover={{ scale: 1.15, y: -8, rotate: Math.random() * 4 - 2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleLetterClick(letter)}
              disabled={isLaunching}
              className={`w-12 h-12 md:w-24 md:h-24 rounded-2xl md:rounded-[32px] text-xl md:text-4xl font-black shadow-2xl border-b-4 md:border-b-[10px] transition-all flex items-center justify-center ${
                fuel.includes(letter)
                  ? 'bg-sky-500 border-sky-800 text-white scale-90 opacity-40 translate-y-2'
                  : 'bg-white border-slate-200 text-slate-800 hover:bg-sky-50'
              }`}
            >
              {letter}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Win Modal */}
      <AnimatePresence>
        {showWin && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-[#0A0F1E]/90 backdrop-blur-2xl flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.5, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[60px] p-12 text-center shadow-2xl max-w-sm w-full border-b-[16px] border-slate-200"
            >
              <div className="relative mb-10">
                <div className="w-32 h-32 bg-sky-100 rounded-full flex items-center justify-center mx-auto border-4 border-sky-200">
                  <Rocket className="w-16 h-16 text-sky-500" />
                </div>
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Sparkles className="absolute -top-4 -right-4 w-16 h-16 text-amber-400" />
                </motion.div>
              </div>
              <h2 className="text-6xl font-black text-slate-800 mb-2 font-display tracking-tight">EPIC!</h2>
              <p className="text-xl font-bold text-slate-400 mb-10 tracking-[0.2em] uppercase">Universe Explored</p>
              
              <button 
                onClick={nextLevel}
                className="w-full py-6 bg-sky-500 rounded-[35px] text-white text-3xl font-black shadow-[0_10px_0_#0369a1] hover:brightness-110 active:translate-y-2 active:shadow-none transition-all btn-bounce flex items-center justify-center gap-4"
              >
                NEXT GALAXY
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
