/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Settings as SettingsIcon } from 'lucide-react';
import { GameType } from './types';
import Menu from './components/Menu';
import BalloonPop from './components/games/BalloonPop';
import MemoryMatch from './components/games/MemoryMatch';
import LetterTrace from './components/games/LetterTrace';
import BasketCatch from './components/games/BasketCatch';
import RocketLaunch from './components/games/RocketLaunch';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import SettingsModal from './components/SettingsModal';

function AppContent() {
  const [currentGame, setCurrentGame] = useState<GameType>('MENU');
  const { setIsSettingsOpen } = useSettings();

  const renderGame = () => {
    switch (currentGame) {
      case 'MENU':
        return <Menu onSelectGame={setCurrentGame} />;
      case 'BALLOON_POP':
        return <BalloonPop onBack={() => setCurrentGame('MENU')} />;
      case 'MEMORY_MATCH':
        return <MemoryMatch onBack={() => setCurrentGame('MENU')} />;
      case 'LETTER_TRACE':
        return <LetterTrace onBack={() => setCurrentGame('MENU')} />;
      case 'BASKET_CATCH':
        return <BasketCatch onBack={() => setCurrentGame('MENU')} />;
      case 'ROCKET_LAUNCH':
        return <RocketLaunch onBack={() => setCurrentGame('MENU')} />;
      case 'WORD_BUILDER':
        return (
          <div className="h-screen w-full flex flex-col items-center justify-center game-bg text-center p-8">
            <h1 className="text-6xl font-black text-amber-500 mb-4 font-display">Coming Soon!</h1>
            <p className="text-slate-500 text-xl font-medium mb-8">We're still building the Word blocks.</p>
            <button 
              onClick={() => setCurrentGame('MENU')}
              className="px-8 py-4 bg-amber-500 text-white rounded-2xl font-black text-xl shadow-[0_6px_0_rgb(245,158,11)] btn-bounce"
            >
              GO BACK
            </button>
          </div>
        );
      default:
        return <Menu onSelectGame={setCurrentGame} />;
    }
  };

  return (
    <main className="min-h-screen w-full bg-white selection:bg-sky-100 flex flex-col relative overflow-x-hidden">
      {/* Global Settings Button - Persistent & Adaptive */}
      <motion.button
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => setIsSettingsOpen(true)}
        className="fixed top-4 md:top-6 right-4 md:right-6 z-[60] p-3 md:p-4 bg-white/80 backdrop-blur-md rounded-2xl md:rounded-3xl shadow-xl border-b-4 border-slate-200 text-slate-400 hover:text-sky-500 transition-all btn-bounce active:scale-90 group"
      >
        <SettingsIcon size={24} className="md:w-8 md:h-8 group-hover:rotate-90 transition-transform duration-500" />
      </motion.button>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentGame}
          initial={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
          transition={{ 
            type: "spring",
            stiffness: 120,
            damping: 20,
            duration: 0.4
          }}
          className="min-h-screen w-full"
        >
          {renderGame()}
        </motion.div>
      </AnimatePresence>

      <SettingsModal />
    </main>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  );
}
