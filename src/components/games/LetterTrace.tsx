import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, PenTool, Eraser, Volume2, Wand2, Loader2, RotateCcw, Play, CheckCircle2 } from 'lucide-react';
import { ALPHABET_DATA } from '../../constants/alphabet';
import { getAlphabetFunFact } from '../../services/geminiService';
import { TRACING_PATHS } from '../../constants/paths';
import Decorations from '../Decorations';
import { useSettings } from '../../context/SettingsContext';
import { triggerHaptic } from '../../services/haptics';

export default function LetterTrace({ onBack }: { onBack: () => void }) {
  const { settings } = useSettings();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [aiFact, setAiFact] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTool, setActiveTool] = useState<'pen' | 'eraser'>('pen');
  const [brushSize, setBrushSize] = useState(1);
  const [isShowingGuide, setIsShowingGuide] = useState(false);
  const [completedLetters, setCompletedLetters] = useState<string[]>([]);
  const currentLetter = ALPHABET_DATA[index];

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Load progress
  useEffect(() => {
    const saved = localStorage.getItem('alphabet_progress');
    if (saved) {
      try {
        setCompletedLetters(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse progress', e);
      }
    }
  }, []);

  // Save progress
  useEffect(() => {
    localStorage.setItem('alphabet_progress', JSON.stringify(completedLetters));
  }, [completedLetters]);

  const markAsComplete = () => {
    if (!completedLetters.includes(currentLetter.letter)) {
      setCompletedLetters(prev => [...prev, currentLetter.letter]);
      triggerHaptic(settings, 20);
      speak(`Great job! You finished letter ${currentLetter.letter}`);
    }
  };

  // Sync stroke width with difficulty
  const STROKE_WIDTH = settings.difficulty === 'EASY' ? 25 : settings.difficulty === 'HARD' ? 10 : 18;

  const handleNext = () => {
    setAiFact(null);
    setDirection(1);
    setIndex(i => (i + 1) % ALPHABET_DATA.length);
    clearCanvas();
  };
  
  const handlePrev = () => {
    setAiFact(null);
    setDirection(-1);
    setIndex(i => (i - 1 + ALPHABET_DATA.length) % ALPHABET_DATA.length);
    clearCanvas();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const askGemini = async () => {
    setIsLoading(true);
    const fact = await getAlphabetFunFact(currentLetter.letter, currentLetter.word);
    setAiFact(fact);
    setIsLoading(false);
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Drawing Logic
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : (e as React.MouseEvent).clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : (e as React.MouseEvent).clientY - rect.top;
    
    // Scale coordinates based on canvas internal resolution
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: x * scaleX, y: y * scaleY };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true;
    lastPoint.current = getCoordinates(e);
    triggerHaptic(settings, 10);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentPoint = getCoordinates(e);
    if (!currentPoint || !lastPoint.current) return;

    ctx.beginPath();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    
    if (activeTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = STROKE_WIDTH * 2 * brushSize;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#0ea5e9'; // sky-500
      ctx.lineWidth = STROKE_WIDTH * brushSize;
    }

    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    ctx.lineTo(currentPoint.x, currentPoint.y);
    ctx.stroke();

    lastPoint.current = currentPoint;
  };

  const stopDrawing = () => {
    isDrawing.current = false;
    lastPoint.current = null;
  };

  const startGuide = () => {
    if (isShowingGuide) return;
    setIsShowingGuide(true);
    speak(`Let's see how to write ${currentLetter.letter}`);
    // Guide will stay for a few seconds or until all strokes animate
    // We use Framer Motion for the actual stroke animation
    setTimeout(() => {
      setIsShowingGuide(false);
    }, 4000);
  };

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMovePerspective = (e: React.MouseEvent) => {
    const { clientX, clientY, currentTarget } = e;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const x = (clientX - left) / width - 0.5;
    const y = (clientY - top) / height - 0.5;
    setMousePos({ x, y });
  };

  const Tooltip = ({ text, children }: { text: string; children: React.ReactNode }) => {
    const [show, setShow] = useState(false);
    return (
      <div 
        className="relative flex items-center justify-center"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onTouchStart={() => setShow(true)}
        onTouchEnd={() => setTimeout(() => setShow(false), 1000)}
      >
        {children}
        <AnimatePresence>
          {show && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.8 }}
              className="absolute bottom-full mb-4 px-3 py-2 bg-slate-800 text-white text-[10px] md:text-xs font-black uppercase tracking-widest rounded-xl shadow-xl z-50 pointer-events-none whitespace-nowrap"
            >
              {text}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-800" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const letterVariants = {
    initial: (dir: number) => ({
      x: dir > 0 ? 500 : -500,
      opacity: 0,
      rotateY: dir > 0 ? 45 : -45,
      scale: 0.5
    }),
    animate: {
      x: 0,
      opacity: 1,
      rotateY: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 80,
        damping: 10,
        mass: 1
      }
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -500 : 500,
      opacity: 0,
      rotateY: dir > 0 ? -45 : 45,
      scale: 0.5,
      transition: {
        duration: 0.4,
        ease: "anticipate"
      }
    })
  };

  return (
    <div className="relative h-screen w-full game-bg flex flex-col p-2 md:p-4 overflow-hidden select-none">
      <Decorations opacity={0.15} />
      
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden opacity-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentLetter.letter}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.4, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute top-[10%] left-[5%] text-[80px] md:text-[140px]"
          >
            {currentLetter.icon}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Header - Compact for all devices */}
      <header className="flex justify-between items-center mb-2 md:mb-4 z-20 px-1 md:px-2">
        <Tooltip text="Go Back">
          <button 
            onClick={onBack}
            className="p-2 md:p-3 bg-white rounded-xl md:rounded-2xl shadow-lg border-b-2 md:border-b-4 border-slate-200 btn-bounce active:scale-90"
          >
            <ChevronLeft className="w-5 h-5 md:w-8 md:h-8 text-slate-500" />
          </button>
        </Tooltip>

        <div className="flex flex-col items-center landscape:hidden">
          <h1 className="text-lg md:text-2xl font-black text-slate-700 font-display tracking-tight">Trace & Learn</h1>
        </div>

        <Tooltip text="Fun Facts!">
          <button 
            onClick={askGemini}
            disabled={isLoading}
            style={{ backgroundColor: currentLetter.color }}
            className="p-2 md:p-3 rounded-xl md:rounded-2xl shadow-lg border-b-2 md:border-b-4 brightness-95 filter hover:brightness-110 active:translate-y-1 transition-all text-white flex items-center gap-2 z-10"
          >
            {isLoading ? <Loader2 className="w-5 h-5 md:w-8 md:h-8 animate-spin" /> : <Wand2 className="w-5 h-5 md:w-8 md:h-8" />}
          </button>
        </Tooltip>
      </header>

      {/* Primary Interaction Zone */}
      <main className="flex-1 flex flex-col landscape:flex-row gap-2 md:gap-8 items-center justify-center relative px-2 md:px-4 max-h-full">
        {/* Previous Button - Hidden on small mobile to save space, but present in sidebar/absolute */}
        <Tooltip text="Previous Letter">
          <button 
            onClick={handlePrev}
            className="hidden md:flex p-3 md:p-5 bg-white rounded-full shadow-xl border-b-4 md:border-b-8 border-slate-200 text-slate-400 btn-bounce"
          >
            <ChevronLeft className="w-8 h-8 md:w-12 md:h-12" />
          </button>
        </Tooltip>

        {/* Tracing Board - Adaptive sizing */}
        <div 
          onMouseMove={handleMouseMovePerspective}
          onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
          className="flex-1 w-full max-w-2xl max-h-[55vh] landscape:max-h-[80vh] md:max-h-none aspect-[4/3] md:aspect-video bg-white rounded-[24px] md:rounded-[60px] shadow-2xl border-[6px] md:border-[12px] border-slate-100 flex flex-col items-center justify-center p-2 md:p-8 relative overflow-hidden perspective-1000"
        >
          {/* Paper lines overlay */}
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-center gap-12 md:gap-24 opacity-10">
            <div className="h-0.5 md:h-1 w-full bg-blue-500" />
            <div className="h-0.5 md:h-1 w-full bg-red-500 border-dashed border-t-2 md:border-t-4" />
            <div className="h-0.5 md:h-1 w-full bg-blue-500" />
          </div>

          <div className="relative flex-1 w-full flex items-center justify-center scale-90 sm:scale-100">
            {/* Letter Layer */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentLetter.letter}
                custom={direction}
                variants={letterVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-col items-center z-10"
              >
                <motion.div 
                  animate={{
                    rotateY: mousePos.x * 20,
                    rotateX: -mousePos.y * 20,
                  }}
                  transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                  className="relative"
                >
                  <motion.span 
                    animate={{ 
                      color: ['#FF6B6B', '#4ECDC4', '#FFD93D', '#6BCB77', '#4D96FF', '#F473B9', '#FF6B6B'],
                      borderImageSource: [
                        'linear-gradient(to bottom, #FF6B6B20, #00000005)',
                        'linear-gradient(to bottom, #4ECDC420, #00000005)',
                        'linear-gradient(to bottom, #FFD93D20, #00000005)',
                        'linear-gradient(to bottom, #FF6B6B20, #00000005)',
                      ]
                    }}
                    transition={{ 
                      duration: 8, 
                      repeat: Infinity, 
                      ease: "linear" 
                    }}
                    style={{ 
                      borderColor: 'currentColor',
                      borderOpacity: 0.1
                    }}
                    className="text-[120px] sm:text-[180px] md:text-[320px] leading-none font-display font-black border-4 md:border-8 rounded-[30px] md:rounded-[80px] px-8 md:px-16 select-none block bg-gradient-to-b from-white to-slate-50 shadow-sm relative"
                  >
                    {currentLetter.letter}
                    {completedLetters.includes(currentLetter.letter) && (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-4 -right-4 md:-top-8 md:-right-8 bg-emerald-500 text-white rounded-full p-2 shadow-xl border-4 border-white"
                      >
                        <CheckCircle2 size={32} className="md:w-16 md:h-16" />
                      </motion.div>
                    )}
                  </motion.span>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* Canvas for user drawing */}
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="absolute inset-0 z-20 w-full h-full cursor-crosshair touch-none"
            />

            {/* Animated Tracing Guide */}
            <AnimatePresence>
              {isShowingGuide && (
                <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center p-4">
                  <svg viewBox="0 0 100 100" className="w-full h-full max-w-[320px] md:max-w-[400px] opacity-80">
                    {TRACING_PATHS[currentLetter.letter]?.map((path, i) => (
                      <motion.path
                        key={`guide-${i}`}
                        d={path}
                        fill="none"
                        stroke={currentLetter.color}
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0, opacity: 0.3 }}
                        animate={{ pathLength: 1, opacity: 0.8 }}
                        transition={{ duration: 1.5, delay: i * 1.2, ease: "easeInOut" }}
                      />
                    ))}
                  </svg>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Nav for Mobile Layout */}
          <div className="md:hidden absolute bottom-2 inset-x-0 flex justify-between px-4 z-40 h-0 overflow-visible">
            <button 
              onClick={handlePrev}
              className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-400 active:scale-90 transform -translate-y-full"
            >
              <ChevronLeft size={20} />
            </button>
            <button 
              onClick={handleNext}
              className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full shadow-lg border border-slate-100 flex items-center justify-center text-slate-400 active:scale-90 transform -translate-y-full"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <Tooltip text="Next Letter">
          <button 
            onClick={handleNext}
            className="hidden md:flex p-3 md:p-5 bg-white rounded-full shadow-xl border-b-4 md:border-b-8 border-slate-200 text-slate-400 btn-bounce"
          >
            <ChevronRight className="w-8 h-8 md:w-12 md:h-12" />
          </button>
        </Tooltip>

        {/* Word Info - Now with interactive character building */}
        <motion.div 
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-white/95 backdrop-blur-sm p-4 md:p-8 rounded-[24px] md:rounded-[40px] border-b-4 md:border-b-8 shadow-xl z-30 w-full md:w-64 landscape:w-56 flex flex-row md:flex-col items-center gap-3 md:gap-6"
          style={{ borderColor: `${currentLetter.color}40` }}
        >
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            className="text-4xl md:text-8xl cursor-pointer"
            onClick={() => {
              speak(currentLetter.word);
              triggerHaptic(settings, 15);
            }}
          >
            {currentLetter.icon}
          </motion.div>
          <div className="flex-1 text-center">
            <div className="flex flex-wrap md:justify-center gap-1">
              {currentLetter.word.split('').map((char, i) => (
                <motion.span
                  key={`${currentLetter.letter}-word-${i}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 + (i * 0.1), type: 'spring' }}
                  className="text-xl md:text-4xl font-black font-display tracking-tight"
                  style={{ color: i === 0 ? currentLetter.color : '#475569' }}
                >
                  {char.toUpperCase()}
                </motion.span>
              ))}
            </div>
            <p className="text-[9px] md:text-xs font-black text-slate-400 uppercase tracking-widest mt-1 hidden sm:block">Building words!</p>
          </div>
          <button 
            onClick={() => speak(currentLetter.letter)}
            className="p-2 md:p-4 bg-slate-50 rounded-xl text-sky-500 hover:bg-sky-100 md:hidden"
          >
            <Volume2 size={20} />
          </button>
        </motion.div>
      </main>

      {/* Brush Size Controls */}
      <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3 md:gap-4 z-40 bg-white/80 backdrop-blur-sm p-2 md:p-3 rounded-2xl md:rounded-3xl border shadow-lg border-slate-100">
        <Tooltip text="Small Brush">
          <button 
            onClick={() => { setBrushSize(0.6); triggerHaptic(settings, 5); }}
            className={`w-8 h-8 md:w-12 md:h-12 rounded-full border-2 flex items-center justify-center transition-all ${brushSize === 0.6 ? 'bg-indigo-500 border-indigo-600 text-white scale-110' : 'bg-white border-slate-200 text-slate-400'}`}
          >
            <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-current rounded-full" />
          </button>
        </Tooltip>
        <Tooltip text="Medium Brush">
          <button 
            onClick={() => { setBrushSize(1); triggerHaptic(settings, 5); }}
            className={`w-8 h-8 md:w-12 md:h-12 rounded-full border-2 flex items-center justify-center transition-all ${brushSize === 1 ? 'bg-indigo-500 border-indigo-600 text-white scale-110' : 'bg-white border-slate-200 text-slate-400'}`}
          >
            <div className="w-2.5 h-2.5 md:w-4 md:h-4 bg-current rounded-full" />
          </button>
        </Tooltip>
        <Tooltip text="Large Brush">
          <button 
            onClick={() => { setBrushSize(1.6); triggerHaptic(settings, 5); }}
            className={`w-8 h-8 md:w-12 md:h-12 rounded-full border-2 flex items-center justify-center transition-all ${brushSize === 1.6 ? 'bg-indigo-500 border-indigo-600 text-white scale-110' : 'bg-white border-slate-200 text-slate-400'}`}
          >
            <div className="w-4 h-4 md:w-6 md:h-6 bg-current rounded-full" />
          </button>
        </Tooltip>
      </div>

      {/* Responsive Tool Bar */}
      <footer className="mt-2 md:mt-8 pb-4 md:pb-8 flex flex-wrap justify-center gap-2 md:gap-4 z-40 scale-95 md:scale-100">
        <Tooltip text="Draw with Pen">
          <button 
            onClick={() => setActiveTool('pen')}
            className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-[16px] md:rounded-2xl border-b-2 md:border-b-4 shadow-lg btn-bounce ${
              activeTool === 'pen' ? 'bg-sky-500 border-sky-700 text-white shadow-sky-200' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <PenTool className="w-5 h-5 md:w-6 md:h-6" />
            <span className="font-bold text-xs md:text-base">Pen</span>
          </button>
        </Tooltip>
        
        <Tooltip text="Show Guide">
          <button 
            onClick={startGuide}
            className="flex items-center gap-2 bg-white px-4 md:px-6 py-2 md:py-3 rounded-[16px] md:rounded-2xl border-b-2 md:border-b-4 border-slate-200 shadow-lg text-slate-700 btn-bounce active:bg-emerald-50"
          >
            <Play className="w-5 h-5 md:w-6 md:h-6 text-emerald-500 fill-emerald-500" />
            <span className="font-bold text-xs md:text-base">Help</span>
          </button>
        </Tooltip>

        <Tooltip text="Eraser Tool">
          <button 
            onClick={() => setActiveTool('eraser')}
            className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-[16px] md:rounded-2xl border-b-2 md:border-b-4 shadow-lg btn-bounce ${
              activeTool === 'eraser' ? 'bg-pink-500 border-pink-700 text-white shadow-pink-200' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <Eraser className="w-5 h-5 md:w-6 md:h-6" />
            <span className="font-bold text-xs md:text-base">Eraser</span>
          </button>
        </Tooltip>

        <Tooltip text="Finish & Save">
          <button 
            onClick={markAsComplete}
            className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-[16px] md:rounded-2xl border-b-2 md:border-b-4 shadow-lg btn-bounce ${
              completedLetters.includes(currentLetter.letter) ? 'bg-emerald-500 border-emerald-700 text-white' : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <motion.div
              animate={completedLetters.includes(currentLetter.letter) ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
            >
              <CheckCircle2 className={`w-5 h-5 md:w-6 md:h-6 ${completedLetters.includes(currentLetter.letter) ? 'text-white' : 'text-emerald-500'}`} />
            </motion.div>
            <span className="font-bold text-xs md:text-base">
              {completedLetters.includes(currentLetter.letter) ? 'Done!' : 'I Did It!'}
            </span>
          </button>
        </Tooltip>

        <Tooltip text="Clear Board">
          <button 
            onClick={clearCanvas}
            className="flex items-center gap-2 bg-white px-4 md:px-6 py-2 md:py-3 rounded-[16px] md:rounded-2xl border-b-2 md:border-b-4 border-slate-200 shadow-lg text-slate-700 btn-bounce"
          >
            <RotateCcw className="w-5 h-5 md:w-6 md:h-6 text-amber-500" />
            <span className="font-bold text-xs md:text-base">Reset</span>
          </button>
        </Tooltip>
      </footer>

      {/* Feedback Overlay */}
      <AnimatePresence>
        {aiFact && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-24 md:bottom-32 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md bg-indigo-600 text-white p-4 rounded-2xl shadow-2xl border-t-2 border-white/20"
          >
            <p className="text-xs md:text-sm font-bold leading-tight line-clamp-3">{aiFact}</p>
            <button 
              onClick={() => setAiFact(null)}
              className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 border-2 border-white shadow-lg"
            >
              <RotateCcw size={12} className="rotate-45" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
