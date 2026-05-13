import React from 'react';
import { motion } from 'motion/react';
import { Sun, Cloud, Sparkles } from 'lucide-react';

export default function Decorations() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {/* Sun */}
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute -top-10 -right-10 text-amber-300 opacity-20"
      >
        <Sun size={200} />
      </motion.div>

      {/* Clouds */}
      <motion.div
        animate={{ x: [-100, 2000] }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        className="absolute top-10 left-0 text-white opacity-20"
      >
        <Cloud size={300} />
      </motion.div>

      <motion.div
        animate={{ x: [2000, -200] }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
        className="absolute top-40 right-0 text-white opacity-40"
      >
        <Cloud size={150} />
      </motion.div>

      <motion.div
        animate={{ x: [-300, 2000] }}
        transition={{ duration: 150, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-40 left-0 text-white opacity-10"
      >
        <Cloud size={400} />
      </motion.div>

      {/* Hills */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-emerald-400/20 rounded-t-[100%] translate-y-20 scale-x-110" />
      <div className="absolute bottom-0 left-[-20%] right-[-20%] h-72 bg-emerald-500/10 rounded-t-[100%] translate-y-36" />

      {/* Decorative Circles */}
      <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-sky-200/20 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-200/20 rounded-full blur-3xl" />

      {/* Birds */}
      <BirdAnimation delay={0} top="15%" />
      <BirdAnimation delay={5} top="25%" />

      {/* Sparkles */}
      <div className="absolute inset-0">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={`sparkle-${i}`}
            animate={{
              opacity: [0, 1, 0],
              scale: [0.5, 1.2, 0.5],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              delay: i * 2,
              ease: "easeInOut"
            }}
            className="absolute text-amber-300"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          >
            <Sparkles size={24} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function BirdAnimation({ delay, top }: { delay: number; top: string }) {
  return (
    <motion.div
      initial={{ x: -100, y: top, opacity: 0 }}
      animate={{ 
        x: [ -100, 2000],
        y: [ top, "20%", top ],
        opacity: [0, 1, 1, 0]
      }}
      transition={{
        duration: 25,
        repeat: Infinity,
        delay: delay,
        ease: "linear"
      }}
      className="absolute text-sky-400/30"
    >
      <div className="flex gap-1">
        <motion.div
          animate={{ rotate: [20, -20, 20] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="w-4 h-1 bg-current rounded-full"
        />
        <motion.div
          animate={{ rotate: [-20, 20, -20] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="w-4 h-1 bg-current rounded-full"
        />
      </div>
    </motion.div>
  );
}
