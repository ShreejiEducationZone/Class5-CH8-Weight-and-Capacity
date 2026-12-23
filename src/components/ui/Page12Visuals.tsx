import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Package } from 'lucide-react';

export const SackSvg: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <svg viewBox="0 0 40 40" width={size} height={size} className="shrink-0">
    <path
      d="M15 8 L25 8 L23 13 C29 16 32 23 30 32 C29 35 11 35 10 32 C8 23 11 16 17 13 Z"
      fill="#FDE68A"
      stroke="#B45309"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <line x1="15" y1="13" x2="25" y2="13" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const TOTAL_EXAMPLE_STEPS = 4; // 0..3
export const TOTAL_CHALLENGE_STEPS = 4; // 0..3

interface Page12ExampleVisualProps {
  mode: 'multiply' | 'divide';
  step: number; // 0..3
  onStepChange: (nextStep: number) => void;
}

export const Page12ExampleVisual: React.FC<Page12ExampleVisualProps> = ({
  mode,
  step,
  onStepChange,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center gap-4 select-none">
      <div className="w-full min-h-[260px] sm:min-h-[290px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {mode === 'multiply' ? (
            step === 0 ? (
              <motion.div
                key="ex1-s0"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="flex flex-col items-center gap-5"
              >
                <div className="flex items-center justify-center gap-3.5 flex-wrap">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="px-4 py-3 rounded-2xl bg-white border border-slate-200 flex flex-col items-center text-center"
                    >
                      <SackSvg size={44} />
                      <div className="text-base sm:text-lg font-bold text-slate-900 tabular-nums mt-1">
                        10 kg 500 g
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-3xl sm:text-5xl font-extrabold tabular-nums text-center">
                  <span className="text-blue-700">4</span>{' '}
                  <span className="text-slate-400">×</span>{' '}
                  <span className="text-blue-700">10 kg</span>{' '}
                  <span className="text-amber-600">500 g</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="ex1-split"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="w-full flex flex-col items-center gap-3.5"
              >
                <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                  <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                  <div className="flex flex-col items-center text-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                      Kilograms (kg)
                    </span>
                    <div className="text-2xl sm:text-4xl font-extrabold text-blue-900 tabular-nums">
                      4 × 10 kg
                    </div>
                  </div>

                  <div className="flex flex-col items-center text-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                      Grams (g)
                    </span>
                    <div className="text-2xl sm:text-4xl font-extrabold text-amber-800 tabular-nums">
                      4 × 500 g
                    </div>
                  </div>
                </div>

                <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative min-h-[112px] sm:min-h-[124px]">
                  <div className="pointer-events-none absolute top-0 bottom-2 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                  {step === 2 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                    >
                      <svg viewBox="0 0 600 120" className="w-full h-full overflow-visible" aria-hidden="true">
                        <motion.path
                          d="M 402 84 Q 300 12 206 32"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="3"
                          strokeDasharray="7 5"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                        />
                        <motion.polygon
                          points="200,33 212,25 214,37"
                          fill="#2563EB"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.45 }}
                        />
                      </svg>
                      <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-[11px] sm:text-xs whitespace-nowrap tabular-nums">
                        2,000 g = 2 kg
                      </span>
                    </motion.div>
                  )}

                  {/* Left column */}
                  <div className="flex flex-col items-center text-center gap-1.5 relative z-20 tabular-nums">
                    {step <= 2 ? (
                      <div className="min-h-[48px] flex items-center justify-center flex-wrap gap-2">
                        <span className="text-3xl sm:text-5xl font-extrabold text-blue-700">
                          = 40 kg
                        </span>
                        {step === 2 && (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600">+</span>
                            <motion.span
                              layoutId="ex1-carry-2kg"
                              transition={{ type: 'spring', stiffness: 185, damping: 22 }}
                              className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-3xl font-extrabold shadow-xs"
                            >
                              2 kg
                            </motion.span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
                      >
                        = 42 kg
                      </motion.div>
                    )}
                  </div>

                  {/* Right column */}
                  <div className="flex flex-col items-center text-center gap-1.5 relative z-20 tabular-nums">
                    <div className="min-h-[48px] flex items-center justify-center">
                      <span
                        className={`font-extrabold ${
                          step >= 2
                            ? 'text-xl sm:text-2xl text-slate-400 line-through'
                            : 'text-3xl sm:text-5xl text-amber-700'
                        }`}
                      >
                        = 2,000 g
                      </span>
                    </div>
                    {step === 1 && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-1.5"
                      >
                        <span className="text-xl sm:text-2xl font-bold text-slate-400">=</span>
                        <motion.span
                          layoutId="ex1-carry-2kg"
                          transition={{ type: 'spring', stiffness: 185, damping: 22 }}
                          className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-2xl font-extrabold shadow-xs"
                        >
                          2 kg
                        </motion.span>
                        <span className="text-xl font-bold text-slate-400">+ 0 g</span>
                      </motion.div>
                    )}
                    {step === 2 && (
                      <span className="px-2.5 py-0.5 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/70 text-blue-400 text-lg font-bold line-through">
                        2 kg
                      </span>
                    )}
                    {step >= 3 && (
                      <span className="text-lg sm:text-xl font-bold text-slate-500">
                        0 g left
                      </span>
                    )}
                  </div>
                </div>

                {step >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center gap-1 tabular-nums text-center"
                  >
                    <div className="text-3xl sm:text-5xl font-extrabold text-emerald-700">
                      Total = 42 kg
                    </div>
                    <div className="text-sm sm:text-base font-medium text-slate-600">
                      All-grams check: 10,500 g × 4 = 42,000 g = 42 kg
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )
          ) : step === 0 ? (
            <motion.div
              key="ex2-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="flex flex-col items-center gap-5"
            >
              <div className="flex items-center justify-center gap-3.5 flex-wrap">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="px-5 py-3 rounded-2xl bg-white border border-slate-200 flex flex-col items-center text-center"
                  >
                    <Package size={38} className="text-amber-600" />
                    <div className="text-sm sm:text-base font-bold text-slate-700 mt-1">
                      Box #{n}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-3xl sm:text-5xl font-extrabold tabular-nums text-center">
                <span className="text-blue-700">4 kg</span>{' '}
                <span className="text-amber-600">800 g</span>{' '}
                <span className="text-rose-500">÷</span>{' '}
                <span className="text-blue-700">4</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="ex2-split"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full flex flex-col items-center gap-4"
            >
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                <div className="flex flex-col items-center text-center gap-2 tabular-nums">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                    Kilograms (kg)
                  </span>
                  <div className="text-2xl sm:text-4xl font-extrabold text-blue-900">
                    4 kg ÷ 4
                  </div>
                  {step >= 1 && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-5xl font-extrabold text-blue-700"
                    >
                      = 1 kg
                    </motion.div>
                  )}
                </div>

                <div className="flex flex-col items-center text-center gap-2 tabular-nums">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                    Grams (g)
                  </span>
                  <div className="text-2xl sm:text-4xl font-extrabold text-amber-800">
                    800 g ÷ 4
                  </div>
                  {step >= 1 && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-5xl font-extrabold text-amber-700"
                    >
                      = 200 g
                    </motion.div>
                  )}
                </div>
              </div>

              {step >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center gap-2 tabular-nums text-center pt-1"
                >
                  <div className="text-2xl sm:text-4xl font-extrabold text-slate-800">
                    Each box = <span className="text-blue-700">1 kg</span>{' '}
                    <span className="text-amber-700">200 g</span>
                    {step >= 3 && (
                      <span className="text-emerald-700"> = 1,200 g</span>
                    )}
                  </div>
                  {step >= 3 && (
                    <div className="text-sm sm:text-base font-medium text-slate-600">
                      All-grams check: 4,800 g ÷ 4 = 1,200 g in each box
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Step Dots */}
      <div className="flex items-center justify-center gap-2" data-no-tap="true">
        {Array.from({ length: TOTAL_EXAMPLE_STEPS }).map((_, idx) => (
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

export interface ChallengeVisualData {
  id: string;
  mode: 'multiply' | 'divide';
  divMethod?: 'separate' | 'toGrams';
  visualCount: number;
  unitKg: number;
  unitG: number;
  unitLabel: string;
  answer: string;
}

interface Page12ChallengeVisualProps {
  challenge: ChallengeVisualData;
  step: number; // 0..3
  verified: boolean;
  onStepChange: (nextStep: number) => void;
}

export const Page12ChallengeVisual: React.FC<Page12ChallengeVisualProps> = ({
  challenge,
  step,
  verified,
  onStepChange,
}) => {
  const { mode, divMethod = 'toGrams', visualCount, unitKg, unitG, unitLabel, answer } = challenge;

  const renderMultiply = () => {
    const prodKg = visualCount * unitKg;
    const prodG = visualCount * unitG;
    const carryKg = Math.floor(prodG / 1000);
    const remG = prodG % 1000;

    return (
      <div className="w-full min-h-[210px] sm:min-h-[235px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key={`${challenge.id}-m0`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                {Array.from({ length: visualCount }, (_, i) => (
                  <div
                    key={i}
                    className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-white flex flex-col items-center text-center"
                  >
                    <SackSvg size={38} />
                    <div className="text-sm sm:text-base font-bold text-slate-800 tabular-nums mt-1">
                      {unitLabel}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                <span className="text-blue-700">{visualCount}</span>{' '}
                <span className="text-slate-400">×</span>{' '}
                <span className="text-blue-700">{unitKg} kg</span>{' '}
                <span className="text-amber-600">{unitG} g</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`${challenge.id}-msplit`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col items-center gap-3"
            >
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                <div className="flex flex-col items-center text-center gap-1">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                    Kilograms (kg)
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-blue-900 tabular-nums">
                    {visualCount} × {unitKg} kg
                  </div>
                </div>

                <div className="flex flex-col items-center text-center gap-1">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                    Grams (g)
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-800 tabular-nums">
                    {visualCount} × {unitG} g
                  </div>
                </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative min-h-[104px] sm:min-h-[116px]">
                <div className="pointer-events-none absolute top-0 bottom-2 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                {step >= 2 && carryKg > 0 && !verified && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                  >
                    <svg viewBox="0 0 600 115" className="w-full h-full overflow-visible" aria-hidden="true">
                      <motion.path
                        d="M 402 82 Q 300 10 206 32"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="3"
                        strokeDasharray="7 5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                      />
                      <motion.polygon
                        points="200,33 212,25 214,37"
                        fill="#2563EB"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.45 }}
                      />
                    </svg>
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-[11px] sm:text-xs whitespace-nowrap tabular-nums">
                      {carryKg * 1000} g = {carryKg} kg
                    </span>
                  </motion.div>
                )}

                <div className="flex flex-col items-center text-center gap-1 relative z-20 tabular-nums">
                  <div className="min-h-[44px] flex items-center justify-center flex-wrap gap-2">
                    <span className="text-3xl sm:text-4xl font-extrabold text-blue-700">
                      = {prodKg} kg
                    </span>
                    {step >= 2 && carryKg > 0 && (
                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-2xl sm:text-3xl font-extrabold text-blue-600">+</span>
                        <motion.span
                          layoutId={`${challenge.id}-carry`}
                          transition={{ type: 'spring', stiffness: 185, damping: 22 }}
                          className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-2xl font-extrabold shadow-xs"
                        >
                          {carryKg} kg
                        </motion.span>
                      </div>
                    )}
                  </div>
                  {step >= 2 && carryKg > 0 && (
                    <span className="text-xs sm:text-sm font-semibold text-blue-600">
                      Add {prodKg} kg + {carryKg} kg
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center text-center gap-1 relative z-20 tabular-nums">
                  <div className="min-h-[44px] flex items-center justify-center">
                    <span
                      className={`font-extrabold ${
                        step >= 2
                          ? 'text-lg sm:text-xl text-slate-400 line-through'
                          : 'text-3xl sm:text-4xl text-amber-700'
                      }`}
                    >
                      = {prodG.toLocaleString()} g
                    </span>
                  </div>
                  {step === 1 && carryKg > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl font-bold text-slate-400">=</span>
                      <motion.span
                        layoutId={`${challenge.id}-carry`}
                        transition={{ type: 'spring', stiffness: 185, damping: 22 }}
                        className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-2xl font-extrabold shadow-xs"
                      >
                        {carryKg} kg
                      </motion.span>
                      {remG > 0 && (
                        <span className="text-xl font-bold text-amber-700">+ {remG} g</span>
                      )}
                    </div>
                  )}
                  {step >= 2 && (
                    <div className="flex items-center gap-2">
                      {!verified && (
                        <span className="px-2 py-0.5 rounded-lg border-2 border-dashed border-blue-300 bg-blue-50/70 text-blue-400 text-base font-bold line-through">
                          {carryKg} kg
                        </span>
                      )}
                      <span className="text-2xl sm:text-3xl font-extrabold text-amber-700">
                        {remG} g
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {step >= 3 && (
                <div className="flex items-center justify-center gap-3 tabular-nums">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-400">Total =</span>
                  <span
                    className={`px-5 py-1.5 rounded-2xl border-2 text-2xl sm:text-4xl font-extrabold tracking-tight transition-colors ${
                      verified
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {verified ? answer : '?'}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderDivide = () => {
    const totalGrams = unitKg * 1000 + unitG;

    return (
      <div className="w-full min-h-[210px] sm:min-h-[235px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key={`${challenge.id}-d0`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                {Array.from({ length: visualCount }, (_, i) => (
                  <div
                    key={i}
                    className="px-3.5 py-2.5 rounded-2xl border border-slate-200 bg-white flex flex-col items-center text-center"
                  >
                    <Package size={30} className="text-amber-600" />
                    <div className="text-sm font-bold text-slate-700 mt-1">#{i + 1}</div>
                  </div>
                ))}
              </div>
              <div className="text-3xl sm:text-4xl font-extrabold tabular-nums">
                <span className="text-blue-700">{unitKg} kg</span>{' '}
                <span className="text-amber-600">{unitG} g</span>{' '}
                <span className="text-rose-500">÷</span>{' '}
                <span className="text-blue-700">{visualCount}</span>
              </div>
            </motion.div>
          ) : divMethod === 'separate' ? (
            <motion.div
              key={`${challenge.id}-dsep`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col items-center gap-4 tabular-nums"
            >
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                <div className="flex flex-col items-center text-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                    Divide Kilograms
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold text-blue-900">
                    {unitKg} kg ÷ {visualCount}
                  </div>
                  {step >= 2 && (
                    <span className="text-sm sm:text-base font-semibold text-blue-600">
                      Find the kg share
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center text-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                    Divide Grams
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold text-amber-800">
                    {unitG} g ÷ {visualCount}
                  </div>
                  {step >= 2 && (
                    <span className="text-sm sm:text-base font-semibold text-amber-700">
                      Find the g share
                    </span>
                  )}
                </div>
              </div>

              {step >= 3 && (
                <div className="flex items-center justify-center gap-3">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-400">Each =</span>
                  <span
                    className={`px-5 py-1.5 rounded-2xl border-2 text-2xl sm:text-4xl font-extrabold tracking-tight transition-colors ${
                      verified
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {verified ? answer : '? kg ? g'}
                  </span>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key={`${challenge.id}-dgram`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col items-center gap-4 tabular-nums text-center"
            >
              <div className="flex flex-col items-center gap-1">
                <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                  Step: Convert All to Grams
                </span>
                <div className="text-2xl sm:text-4xl font-extrabold text-slate-800">
                  <span className="text-blue-700">{unitKg} kg</span>{' '}
                  <span className="text-amber-600">{unitG} g</span>{' '}
                  <span className="text-slate-400">=</span>{' '}
                  <span className="text-emerald-700">{totalGrams.toLocaleString()} g</span>
                </div>
              </div>

              {step >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-600">
                    Share Equally Across {visualCount} Parts
                  </span>
                  <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                    {totalGrams.toLocaleString()} g{' '}
                    <span className="text-rose-500">÷</span> {visualCount}
                  </div>
                </motion.div>
              )}

              {step >= 3 && (
                <div className="flex items-center justify-center gap-3">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-400">Each =</span>
                  <span
                    className={`px-5 py-1.5 rounded-2xl border-2 text-2xl sm:text-4xl font-extrabold tracking-tight transition-colors ${
                      verified
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {verified ? answer : '? g'}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center gap-3 select-none">
      {mode === 'multiply' ? renderMultiply() : renderDivide()}

      {/* Minimal Step Dots */}
      <div className="flex items-center justify-center gap-2" data-no-tap="true">
        {Array.from({ length: TOTAL_CHALLENGE_STEPS }).map((_, idx) => (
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
