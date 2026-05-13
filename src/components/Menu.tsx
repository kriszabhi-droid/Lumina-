import React from 'react';
import { motion } from 'motion/react';
import { GameType } from '../types';
import { Sparkles, Gamepad2, BookOpen, Layers, Type, ShoppingBasket, Rocket } from 'lucide-react';
import Decorations from './Decorations';

interface MenuProps {
  onSelectGame: (game: GameType) => void;
}

export default function Menu({ onSelectGame }: MenuProps) {
  const games = [
    {
      id: 'BALLOON_POP' as GameType,
      title: 'Balloon Pop',
      description: 'Quick! Pop the right letter bubbles!',
      icon: <Sparkles className="w-12 h-12 text-pink-500" />,
      color: 'bg-pink-50 border-pink-200',
      tag: 'FAVORITE',
      tagColor: 'bg-pink-500'
    },
    {
      id: 'MEMORY_MATCH' as GameType,
      title: 'Memory Match',
      description: 'Match letters with their animal friends!',
      icon: <Layers className="w-12 h-12 text-emerald-500" />,
      color: 'bg-emerald-50 border-emerald-200',
      tag: 'PUZZLE',
      tagColor: 'bg-emerald-500'
    },
    {
      id: 'LETTER_TRACE' as GameType,
      title: 'Alpha Trace',
      description: 'Learn how to write every letter!',
      icon: <BookOpen className="w-12 h-12 text-sky-500" />,
      color: 'bg-sky-50 border-sky-200',
      tag: 'NEW',
      tagColor: 'bg-sky-500'
    },
    {
      id: 'BASKET_CATCH' as GameType,
      title: 'Basket Catch',
      description: 'Catch falling items in your basket!',
      icon: <ShoppingBasket className="w-12 h-12 text-amber-500" />,
      color: 'bg-amber-50 border-amber-200',
      tag: 'FUN',
      tagColor: 'bg-amber-500'
    },
    {
      id: 'ROCKET_LAUNCH' as GameType,
      title: 'Rocket Fuel',
      description: 'Fuel the rocket with letters to launch!',
      icon: <Rocket className="w-12 h-12 text-sky-400" />,
      color: 'bg-slate-50 border-slate-200',
      tag: 'HOT',
      tagColor: 'bg-orange-500'
    },
    {
      id: 'WORD_BUILDER' as GameType,
      title: 'Word Builder',
      description: 'Coming soon! Build words with blocks.',
      icon: <Type className="w-12 h-12 text-indigo-500" />,
      color: 'bg-indigo-50 border-indigo-200',
      tag: 'SOON',
      tagColor: 'bg-indigo-500'
    }
  ];

  return (
    <div className="min-h-screen w-full flex flex-col p-4 md:p-8 lg:p-12 relative game-bg custom-scrollbar overflow-x-hidden">
      <Decorations />
      
      <header className="mb-6 md:mb-12 text-center z-10 pt-4 md:pt-0 landscape:mb-4">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="inline-block relative"
        >
          <h1 className="text-5xl md:text-8xl font-black text-slate-800 tracking-tighter mb-1 md:mb-2 drop-shadow-sm font-display landscape:text-6xl">
            Alpha<span className="text-sky-500">Quest</span>
          </h1>
          <div className="absolute -top-4 -right-6 md:-right-8">
            <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-amber-400 animate-pulse" />
          </div>
        </motion.div>
        <p className="text-slate-400 text-[10px] md:text-lg font-black tracking-[0.2em] md:tracking-widest uppercase mt-1 md:mt-4 landscape:text-xs">
          The Ultimate Alphabet Adventure
        </p>
      </header>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-6 max-w-[1600px] mx-auto w-full mb-8 z-10 landscape:grid-cols-2 lg:landscape:grid-cols-3 xl:landscape:grid-cols-6">
        {games.map((game, i) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ 
              opacity: 1, 
              scale: 1, 
              y: 0,
            }}
            transition={{ 
              type: 'spring', 
              damping: 15, 
              stiffness: 100, 
              delay: i * 0.1 
            }}
            whileHover={{ 
              y: -12,
              scale: 1.02,
              transition: { type: 'spring', stiffness: 400, damping: 10 }
            }}
            onClick={() => onSelectGame(game.id)}
            className={`cursor-pointer rounded-[32px] md:rounded-[40px] p-6 border-b-[8px] md:border-b-[16px] ${game.color} flex flex-col items-center justify-center text-center transition-all shadow-xl md:shadow-2xl group relative overflow-hidden active:scale-95 landscape:p-4`}
          >
            <motion.div
              animate={{
                y: [0, -6, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.5
              }}
              className="relative mb-4 md:mb-6"
            >
              <div className="absolute inset-0 bg-white/60 blur-2xl rounded-full scale-150 transform group-hover:scale-175 transition-transform" />
              <div className="relative bg-white p-4 md:p-6 rounded-[24px] md:rounded-[32px] shadow-xl border-b-4 border-slate-100 group-hover:rotate-6 transition-transform">
                {React.cloneElement(game.icon as React.ReactElement, { className: 'w-8 h-8 md:w-12 md:h-12' })}
              </div>
            </motion.div>

            <div className={`mb-2 md:mb-3 px-3 py-0.5 md:py-1 ${game.tagColor} text-white rounded-full text-[8px] md:text-[10px] font-black tracking-widest uppercase`}>
              {game.tag}
            </div>

            <h2 className="text-xl md:text-3xl font-black text-slate-800 mb-1 md:mb-2 font-display">{game.title}</h2>
            <p className="text-slate-500 font-medium leading-tight text-xs md:text-base line-clamp-2">{game.description}</p>
          </motion.div>
        ))}
      </div>

      <footer className="text-center text-slate-300 font-bold uppercase tracking-widest text-[10px] md:text-sm pt-4 md:pt-8 border-t border-slate-100 pb-8 z-10 landscape:pb-4">
        Designed for little explorers
      </footer>
    </div>
  );
}
