import React from 'react';
import { motion } from 'motion/react';
import { Mascot3D } from '../mascot/Mascot3D';
import { ActionButton } from './ActionButton';
import type { MascotMood } from '../mascot/mascotTypes';

interface IntroHeroProps {
  title: React.ReactNode;
  description: React.ReactNode;
  ctaLabel: React.ReactNode;
  onStart: () => void;
  mood?: MascotMood;
}

export const IntroHero: React.FC<IntroHeroProps> = ({
  title,
  description,
  ctaLabel,
  onStart,
  mood = 'wave',
}) => {
  return (
    <motion.div
      key="intro"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className="flex-1 min-h-0 flex flex-col md:flex-row items-center justify-center gap-8 lg:gap-14 max-w-6xl w-full mx-auto px-2"
    >
      <div className="shrink-0 flex items-center justify-center">
        <Mascot3D mood={mood} width={360} height={385} />
      </div>

      <div className="flex-1 min-w-0 flex flex-col items-center md:items-start text-center md:text-left max-w-2xl">
        <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-slate-900 tracking-tight leading-[1.12] mb-5">
          {title}
        </h1>
        <p className="text-xl sm:text-2xl text-slate-600 leading-relaxed mb-9 max-w-xl">
          {description}
        </p>
        <ActionButton size="lg" onClick={onStart}>
          {ctaLabel}
        </ActionButton>
      </div>
    </motion.div>
  );
};
