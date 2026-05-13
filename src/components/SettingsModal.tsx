import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Volume2, Gauge, Trophy, Zap, Smartphone, Headphones } from 'lucide-react';
import { useSettings, Difficulty, Speed } from '../context/SettingsContext';

export default function SettingsModal() {
  const { settings, updateSettings, isSettingsOpen, setIsSettingsOpen } = useSettings();

  if (!isSettingsOpen) return null;

  const difficulties: Difficulty[] = ['EASY', 'NORMAL', 'HARD'];
  const speeds: Speed[] = ['SLOW', 'NORMAL', 'FAST'];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
        onClick={() => setIsSettingsOpen(false)}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-white w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl border-b-[12px] border-slate-200 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-sky-500 p-6 flex justify-between items-center text-white">
            <div className="flex items-center gap-3">
              <Zap className="fill-white" />
              <h2 className="text-2xl font-black uppercase tracking-tight">Game Settings</h2>
            </div>
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X size={28} />
            </button>
          </div>

          <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar landscape:max-h-[60vh] landscape:max-w-2xl landscape:mx-auto">
            <div className="grid grid-cols-1 landscape:grid-cols-2 gap-8 landscape:gap-x-12">
              <div className="space-y-8">
                {/* Difficulty */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Trophy size={18} className="font-black" />
                    <span className="text-xs font-black uppercase tracking-widest">Global Difficulty</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {difficulties.map((d) => (
                      <button
                        key={d}
                        onClick={() => updateSettings({ difficulty: d })}
                        className={`py-3 rounded-2xl font-black text-sm transition-all border-b-4 ${
                          settings.difficulty === d
                            ? 'bg-sky-500 text-white border-sky-700 scale-95'
                            : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Speed */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Gauge size={18} />
                    <span className="text-xs font-black uppercase tracking-widest">Animation Speed</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {speeds.map((s) => (
                      <button
                        key={s}
                        onClick={() => updateSettings({ speed: s })}
                        className={`py-3 rounded-2xl font-black text-sm transition-all border-b-4 ${
                          settings.speed === s
                            ? 'bg-amber-500 text-white border-amber-700 scale-95'
                            : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                {/* Volume */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Volume2 size={18} />
                      <span className="text-xs font-black uppercase tracking-widest">Volume Control</span>
                    </div>
                    <span className="font-black text-sky-500">{Math.round(settings.volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={settings.volume}
                    onChange={(e) => updateSettings({ volume: parseFloat(e.target.value) })}
                    className="w-full h-3 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => updateSettings({ vibration: !settings.vibration })}
                    className={`flex items-center justify-between p-4 rounded-3xl border-2 transition-all ${
                      settings.vibration ? 'border-sky-200 bg-sky-50' : 'border-slate-100 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 text-slate-700">
                        <Smartphone size={20} className={settings.vibration ? 'text-sky-500' : 'text-slate-400'} />
                        <span className="font-bold">Haptics</span>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.vibration ? 'bg-sky-500' : 'bg-slate-200'}`}>
                        <motion.div 
                          animate={{ x: settings.vibration ? 24 : 4 }}
                          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                        />
                    </div>
                  </button>

                  <button 
                    onClick={() => updateSettings({ highPerformance: !settings.highPerformance })}
                    className={`flex items-center justify-between p-4 rounded-3xl border-2 transition-all ${
                      settings.highPerformance ? 'border-sky-200 bg-sky-50' : 'border-slate-100 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 text-slate-700">
                        <Zap size={20} className={settings.highPerformance ? 'text-sky-500' : 'text-slate-400'} />
                        <span className="font-bold">Performance</span>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative transition-colors ${settings.highPerformance ? 'bg-sky-500' : 'bg-slate-200'}`}>
                        <motion.div 
                          animate={{ x: settings.highPerformance ? 24 : 4 }}
                          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                        />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="p-6 bg-slate-50 text-center border-t border-slate-100">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Alphabet Adventure v2.0</p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
