import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowDown } from 'lucide-react';

export interface AnimatedWeightAdditionProps {
  aKg: number;
  aG: number;
  bKg: number;
  bG: number;
  step: number; // 0..7
  onStepChange: (nextStep: number) => void;
}

export const TOTAL_ADDITION_STEPS = 8; // 0..7

export const AnimatedWeightAddition: React.FC<AnimatedWeightAdditionProps> = ({
  aKg,
  aG,
  bKg,
  bG,
  step,
  onStepChange,
}) => {
  const sumKg = aKg + bKg;
  const sumG = aG + bG;
  const carryKg = Math.floor(sumG / 1000);
  const remG = sumG % 1000;
  const finalKg = sumKg + carryKg;

  const finalLabel = remG > 0 ? `${finalKg} kg ${remG} g` : `${finalKg} kg`;

  return (
    <div className="w-full max-w-4xl flex flex-col items-center justify-between gap-6 select-none py-2">
      {/* Open, Box-Free Centered Animation Canvas */}
      <div className="w-full min-h-[310px] sm:min-h-[340px] flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            /* STEP 0: Pure Big Equation */
            <motion.div
              key="step0-equation"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.28 }}
              className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-2 tabular-nums text-center"
            >
              <span className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                <span className="text-blue-700">{aKg} kg</span>{' '}
                <span className="text-amber-600">{aG} g</span>
              </span>
              <span className="text-4xl sm:text-6xl font-bold text-slate-400 px-1">+</span>
              <span className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                <span className="text-blue-700">{bKg} kg</span>{' '}
                <span className="text-amber-600">{bG} g</span>
              </span>
            </motion.div>
          ) : (
            /* STEPS 1..7: Open Two-Side Split & Animated Carry */
            <motion.div
              key="split-stage"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="w-full flex flex-col items-center gap-4 relative"
            >
              {/* TOP PART: Column Headers + Original Addends */}
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                {/* Vertical Center Hairline Divider */}
                <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                <div className="flex flex-col items-center text-center gap-2">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                    Kilograms (kg)
                  </span>
                  <motion.div
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28 }}
                    className="text-3xl sm:text-4xl font-extrabold text-blue-900 tabular-nums"
                  >
                    {aKg} kg <span className="text-slate-400 font-bold">+</span> {bKg} kg
                  </motion.div>
                </div>

                <div className="flex flex-col items-center text-center gap-2">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                    Grams (g)
                  </span>
                  <motion.div
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28 }}
                    className="text-3xl sm:text-4xl font-extrabold text-amber-800 tabular-nums"
                  >
                    {aG} g <span className="text-slate-400 font-bold">+</span> {bG} g
                  </motion.div>
                </div>
              </div>

              {/* MIDDLE PART: Sums + Regrouping + Properly Aligned Carry Arc (Step 5) */}
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative min-h-[126px] sm:min-h-[140px]">
                {/* Vertical Center Hairline Divider */}
                <div className="pointer-events-none absolute top-0 bottom-2 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                {/* Clean Carry Arrow Overlay spanning ONLY the sums/carry zone */}
                <AnimatePresence>
                  {step === 5 && (
                    <motion.div
                      key="carry-arrow-overlay"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                    >
                      <svg
                        viewBox="0 0 600 130"
                        className="w-full h-full overflow-visible"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M 402 92 Q 300 14 206 34"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="3.2"
                          strokeDasharray="7 5"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0.25 }}
                          animate={{ pathLength: 1, opacity: 0.95 }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                        <motion.polygon
                          points="200,35 212,27 214,39"
                          fill="#2563EB"
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.48, duration: 0.16 }}
                        />
                      </svg>
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.22 }}
                        className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-[11px] sm:text-xs whitespace-nowrap tabular-nums shadow-2xs"
                      >
                        1,000 g = 1 kg
                      </motion.span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* LEFT CALCULATION COLUMN */}
                <div className="flex flex-col items-center text-center gap-2.5 relative z-20">
                  <div className="min-h-[54px] flex items-center justify-center tabular-nums">
                    {step >= 2 && step <= 5 && (
                      <motion.div
                        key="kg-base-row"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24 }}
                        className="flex flex-wrap items-center justify-center gap-2"
                      >
                        <span className="text-4xl sm:text-5xl font-extrabold text-blue-700">
                          = {sumKg} kg
                        </span>
                        {step === 5 && (
                          <div className="inline-flex items-center gap-1.5">
                            <motion.span
                              initial={{ opacity: 0, scale: 0.7 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.2, duration: 0.2 }}
                              className="text-3xl sm:text-4xl font-extrabold text-blue-600"
                            >
                              +
                            </motion.span>
                            <motion.span
                              layoutId="carry-kg-pill"
                              transition={{ type: 'spring', stiffness: 185, damping: 22 }}
                              className="px-3 py-0.5 rounded-xl bg-blue-600 text-white text-2xl sm:text-3xl font-extrabold shadow-sm"
                            >
                              {carryKg} kg
                            </motion.span>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {step >= 6 && (
                      <motion.div
                        key="kg-final-row"
                        initial={{ opacity: 0, scale: 0.86 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.28, type: 'spring', stiffness: 260, damping: 20 }}
                      >
                        <span className="text-4xl sm:text-5xl font-extrabold text-blue-700">
                          = {finalKg} kg
                        </span>
                      </motion.div>
                    )}
                  </div>

                  <div className="min-h-[44px] flex items-center justify-center">
                    {step === 5 && (
                      <motion.span
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.28, duration: 0.2 }}
                        className="text-xs sm:text-sm font-semibold text-blue-600"
                      >
                        Carried {carryKg} kg from {sumG.toLocaleString()} g
                      </motion.span>
                    )}
                  </div>
                </div>

                {/* RIGHT CALCULATION COLUMN */}
                <div className="flex flex-col items-center text-center gap-2.5 relative z-20">
                  <div className="min-h-[54px] flex items-center justify-center tabular-nums">
                    {step >= 3 && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.24 }}
                        className={`font-extrabold transition-all ${
                          step >= 5
                            ? 'text-xl sm:text-2xl text-slate-400 line-through decoration-2'
                            : 'text-4xl sm:text-5xl text-amber-700'
                        }`}
                      >
                        = {sumG.toLocaleString()} g
                      </motion.div>
                    )}
                  </div>

                  <div className="min-h-[44px] flex items-center justify-center tabular-nums">
                    {step === 4 && (
                      <motion.div
                        key="g-split-row"
                        initial={{ opacity: 0, y: -8, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.24 }}
                        className="flex flex-wrap items-center justify-center gap-2"
                      >
                        <span className="text-2xl sm:text-3xl font-bold text-slate-400">=</span>
                        <motion.span
                          layoutId="carry-kg-pill"
                          transition={{ type: 'spring', stiffness: 185, damping: 22 }}
                          className="px-3 py-0.5 rounded-xl bg-blue-600 text-white text-2xl sm:text-3xl font-extrabold shadow-sm"
                        >
                          {carryKg} kg
                        </motion.span>
                        <span className="text-2xl sm:text-3xl font-bold text-slate-400">+</span>
                        <span className="text-3xl sm:text-4xl font-extrabold text-amber-700">
                          {remG} g
                        </span>
                      </motion.div>
                    )}

                    {step === 5 && (
                      <motion.div
                        key="g-carry-origin"
                        initial={{ opacity: 0.7 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.22 }}
                        className="flex flex-wrap items-center justify-center gap-2"
                      >
                        <span className="px-2.5 py-0.5 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/70 text-blue-400 text-lg sm:text-xl font-bold line-through">
                          {carryKg} kg
                        </span>
                        <span className="text-2xl sm:text-3xl font-bold text-slate-300">+</span>
                        <span className="text-3xl sm:text-4xl font-extrabold text-amber-700">
                          {remG} g
                        </span>
                      </motion.div>
                    )}

                    {step >= 6 && (
                      <motion.div
                        key="g-remaining-row"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.25 }}
                      >
                        <span className="text-4xl sm:text-5xl font-extrabold text-amber-700">
                          {remG} g
                        </span>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>

              {/* STEP 7: Merge Both Together at Bottom — Pure Clean Typography, No Box, No Sparkle */}
              <AnimatePresence>
                {step >= 7 && (
                  <motion.div
                    key="final-merge-row"
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="w-full pt-2 flex flex-col items-center gap-2"
                  >
                    <div className="flex items-center gap-8 text-slate-400">
                      <motion.div
                        initial={{ x: -36, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.32 }}
                        className="flex items-center gap-1.5 text-blue-700 font-extrabold text-xl sm:text-2xl tabular-nums"
                      >
                        <span>{finalKg} kg</span>
                        <ArrowDown size={18} className="text-slate-400 rotate-[-25deg]" />
                      </motion.div>
                      <motion.div
                        initial={{ x: 36, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.32 }}
                        className="flex items-center gap-1.5 text-amber-700 font-extrabold text-xl sm:text-2xl tabular-nums"
                      >
                        <ArrowDown size={18} className="text-slate-400 rotate-[25deg]" />
                        <span>{remG} g</span>
                      </motion.div>
                    </div>

                    <motion.div
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.14, type: 'spring', stiffness: 260, damping: 18 }}
                      className="text-4xl sm:text-6xl font-extrabold text-emerald-700 tabular-nums tracking-tight"
                    >
                      {finalLabel}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Minimal Step Dots Only (with data-no-tap so clicking a dot jumps cleanly) */}
      <div className="flex items-center justify-center gap-2" data-no-tap="true">
        {Array.from({ length: TOTAL_ADDITION_STEPS }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Step ${idx + 1}`}
            onClick={() => onStepChange(idx)}
            className={`h-2.5 rounded-full transition-all cursor-pointer ${
              idx === step
                ? 'w-7 bg-blue-600'
                : idx < step
                ? 'w-2.5 bg-emerald-500'
                : 'w-2.5 bg-slate-300 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

/* Richer Ladder Graphics for Stage 1 (From Tiny to Big) */
export const RichLadderGraphic: React.FC<{
  id: 'mg' | 'g' | 'kg' | 'quintal';
  packed: boolean;
}> = ({ id, packed }) => {
  if (id === 'mg') {
    return (
      <svg viewBox="0 0 300 130" className="w-full max-w-[310px] h-28 select-none">
        <defs>
          <linearGradient id="cubeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#BFDBFE" />
          </linearGradient>
        </defs>
        <g transform="translate(22,36)">
          <ellipse cx="18" cy="28" rx="8" ry="5" fill="#78350F" />
          <ellipse cx="29" cy="27" rx="5.5" ry="4.2" fill="#92400E" />
          <circle cx="38" cy="24" r="4.8" fill="#78350F" />
          <path
            d="M20 31 L14 42 M28 31 L28 42 M35 30 L42 40 M41 21 L47 16 M41 23 L48 22"
            stroke="#78350F"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <text x="29" y="62" textAnchor="middle" fontSize="14" fontWeight="800" fill="#475569">
            1 mg
          </text>
        </g>

        <text x="122" y="68" textAnchor="middle" fontSize="20" fontWeight="800" fill="#2563EB">
          × 1,000
        </text>

        <g transform="translate(194,20)">
          <rect
            x="10"
            y="10"
            width="52"
            height="52"
            rx="10"
            fill={packed ? 'url(#cubeGrad)' : '#F8FAFC'}
            stroke={packed ? '#2563EB' : '#94A3B8'}
            strokeWidth="2.8"
          />
          <circle cx="24" cy="24" r="2.2" fill="#60A5FA" />
          <circle cx="46" cy="26" r="2" fill="#60A5FA" />
          <circle cx="35" cy="50" r="2" fill="#60A5FA" />
          <text x="36" y="42" textAnchor="middle" fontSize="18" fontWeight="800" fill="#1E3A8A">
            1 g
          </text>
          <text x="36" y="82" textAnchor="middle" fontSize="14" fontWeight="700" fill="#047857">
            Sugar Cube
          </text>
        </g>
      </svg>
    );
  }

  if (id === 'g') {
    return (
      <svg viewBox="0 0 300 130" className="w-full max-w-[310px] h-28 select-none">
        <defs>
          <linearGradient id="pouchGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#FDE68A" />
          </linearGradient>
          <linearGradient id="kgBagGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <g transform="translate(22,26)">
          <rect x="8" y="10" width="44" height="46" rx="10" fill="url(#pouchGrad)" stroke="#D97706" strokeWidth="2.5" />
          <text x="30" y="39" textAnchor="middle" fontSize="16" fontWeight="800" fill="#92400E">
            1 g
          </text>
          <text x="30" y="75" textAnchor="middle" fontSize="14" fontWeight="700" fill="#475569">
            Spice Pinch
          </text>
        </g>

        <text x="122" y="68" textAnchor="middle" fontSize="20" fontWeight="800" fill="#2563EB">
          × 1,000
        </text>

        <g transform="translate(190,14)">
          <path
            d="M20 14 H56 L51 24 C61 29 65 44 62 62 C59 69 17 69 14 62 C11 44 15 29 25 24 Z"
            fill={packed ? 'url(#kgBagGrad)' : '#E2E8F0'}
            stroke={packed ? '#1D4ED8' : '#64748B'}
            strokeWidth="2.8"
          />
          <line x1="25" y1="24" x2="51" y2="24" stroke="#1D4ED8" strokeWidth="2.5" strokeLinecap="round" />
          <text x="38" y="51" textAnchor="middle" fontSize="17" fontWeight="800" fill="#1E3A8A">
            1 kg
          </text>
          <text x="38" y="88" textAnchor="middle" fontSize="14" fontWeight="700" fill="#047857">
            Grocery Bag
          </text>
        </g>
      </svg>
    );
  }

  if (id === 'kg') {
    return (
      <svg viewBox="0 0 300 130" className="w-full max-w-[310px] h-28 select-none">
        <defs>
          <linearGradient id="quintalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
        </defs>
        <g transform="translate(20,22)">
          <path
            d="M16 14 H44 L40 23 C48 27 51 39 49 56 C47 62 13 62 11 56 C9 39 12 27 20 23 Z"
            fill="#DBEAFE"
            stroke="#2563EB"
            strokeWidth="2.5"
          />
          <text x="30" y="47" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1E3A8A">
            1 kg
          </text>
          <text x="30" y="80" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">
            Small Bag
          </text>
        </g>

        <text x="120" y="68" textAnchor="middle" fontSize="20" fontWeight="800" fill="#2563EB">
          × 100
        </text>

        <g transform="translate(182,8)">
          <path
            d="M25 14 H71 L65 26 C77 32 82 49 77 73 C74 81 22 81 19 73 C14 49 19 32 31 26 Z"
            fill={packed ? 'url(#quintalGrad)' : '#F1F5F9'}
            stroke={packed ? '#B45309' : '#64748B'}
            strokeWidth="2.8"
          />
          <text x="48" y="57" textAnchor="middle" fontSize="15" fontWeight="800" fill="#78350F">
            100 kg
          </text>
          <text x="48" y="97" textAnchor="middle" fontSize="14" fontWeight="700" fill="#047857">
            1 Quintal
          </text>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 300 130" className="w-full max-w-[310px] h-28 select-none">
      <g transform="translate(16,22)">
        <path
          d="M16 12 H48 L43 21 C52 26 55 38 52 57 C50 63 14 63 12 57 C9 38 12 26 21 21 Z"
          fill="#FDE68A"
          stroke="#B45309"
          strokeWidth="2.5"
        />
        <text x="32" y="45" textAnchor="middle" fontSize="13" fontWeight="800" fill="#78350F">
          100 kg
        </text>
        <text x="32" y="81" textAnchor="middle" fontSize="13" fontWeight="700" fill="#475569">
          1 Quintal
        </text>
      </g>

      <text x="114" y="68" textAnchor="middle" fontSize="20" fontWeight="800" fill="#2563EB">
        × 10
      </text>

      <g transform="translate(158,20)">
        <rect
          x="6"
          y="16"
          width="74"
          height="44"
          rx="8"
          fill={packed ? '#BAE6FD' : '#E2E8F0'}
          stroke={packed ? '#0369A1' : '#64748B'}
          strokeWidth="2.8"
        />
        <path
          d="M80 28 H102 L112 42 V60 H80 Z"
          fill={packed ? '#60A5FA' : '#CBD5E1'}
          stroke={packed ? '#0369A1' : '#64748B'}
          strokeWidth="2.8"
        />
        <circle cx="26" cy="64" r="9" fill="#0F172A" />
        <circle cx="26" cy="64" r="3.5" fill="#CBD5E1" />
        <circle cx="94" cy="64" r="9" fill="#0F172A" />
        <circle cx="94" cy="64" r="3.5" fill="#CBD5E1" />
        <text x="43" y="43" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0C4A6E">
          1,000 kg
        </text>
        <text x="58" y="91" textAnchor="middle" fontSize="14" fontWeight="700" fill="#047857">
          1 Tonne
        </text>
      </g>
    </svg>
  );
};
