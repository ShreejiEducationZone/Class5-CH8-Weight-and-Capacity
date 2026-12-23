import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppContext } from '../../context/AppContext';
import { roadmap } from '../../data/roadmap';

const PAGE_AURA_THEMES = [
  'aura-sky',
  'aura-rose',
  'aura-mint',
  'aura-lavender',
  'aura-peach',
  'aura-aqua',
  'aura-coral',
  'aura-indigo',
  'aura-teal',
  'aura-amber',
] as const;

export const AmbientBackdrop: React.FC = () => {
  const { currentTopicId } = useAppContext();
  const idx = Math.max(0, roadmap.findIndex((t) => t.id === currentTopicId));
  const auraClass = PAGE_AURA_THEMES[idx % PAGE_AURA_THEMES.length];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-[#f5f6f8]">
      <AnimatePresence mode="sync">
        <motion.div
          key={auraClass}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className={`absolute inset-0 bg-soft-aura ${auraClass}`}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-soft-grid" />
    </div>
  );
};
