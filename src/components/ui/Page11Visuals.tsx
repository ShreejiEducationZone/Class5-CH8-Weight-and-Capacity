import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export interface ProblemVisualItem {
  id: string;
  mode: 'add' | 'sub' | 'twostep';
  parts: string[];
  addTerms?: { kg: number; g: number }[];
  subTerms?: { aKg: number; aG: number; bKg: number; bG: number; needsBorrow: boolean };
  twoStep?: {
    startKg: number;
    usedKg: number;
    usedG: number;
    leftKg: number;
    leftG: number;
    addedKg: number;
    addedG: number;
  };
  answerLabel: string;
}

export const TOTAL_PROBLEM_STEPS = 4; // 0: setup, 1: group/compare, 2: carry/borrow, 3: solve with options

interface Page11StepVisualProps {
  problem: ProblemVisualItem;
  step: number; // 0..3
  verified: boolean;
  onStepChange: (nextStep: number) => void;
}

export const Page11StepVisual: React.FC<Page11StepVisualProps> = ({
  problem,
  step,
  verified,
  onStepChange,
}) => {
  const renderAddVisual = () => {
    const terms = problem.addTerms ?? [];
    const sumKg = terms.reduce((acc, t) => acc + t.kg, 0);
    const sumG = terms.reduce((acc, t) => acc + t.g, 0);
    const carryKg = Math.floor(sumG / 1000);
    const remG = sumG % 1000;

    return (
      <div className="w-full flex flex-col items-center justify-center min-h-[220px] sm:min-h-[250px]">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key={`${problem.id}-add-s0`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2 tabular-nums text-center"
            >
              {terms.map((t, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span className="text-3xl sm:text-5xl font-bold text-slate-400">+</span>
                  )}
                  <span className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                    <span className="text-blue-700">{t.kg} kg</span>{' '}
                    <span className="text-amber-600">{t.g} g</span>
                  </span>
                </React.Fragment>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={`${problem.id}-add-split`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full flex flex-col items-center gap-3"
            >
              {/* Headers + Terms */}
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                <div className="flex flex-col items-center text-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                    Kilograms (kg)
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-blue-900 tabular-nums">
                    {terms.map((t) => `${t.kg} kg`).join(' + ')}
                  </div>
                </div>

                <div className="flex flex-col items-center text-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                    Grams (g)
                  </span>
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-800 tabular-nums">
                    {terms.map((t) => `${t.g} g`).join(' + ')}
                  </div>
                </div>
              </div>

              {/* Calculation & Carry Zone */}
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative min-h-[112px] sm:min-h-[124px]">
                <div className="pointer-events-none absolute top-0 bottom-2 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                {/* Clean Carry Arrow Overlay (Step 2+) */}
                {step >= 2 && carryKg > 0 && !verified && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.22 }}
                    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 600 120"
                      className="w-full h-full overflow-visible"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="M 402 84 Q 300 12 206 32"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="3"
                        strokeDasharray="7 5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0.3 }}
                        animate={{ pathLength: 1, opacity: 0.9 }}
                        transition={{ duration: 0.55, ease: 'easeOut' }}
                      />
                      <motion.polygon
                        points="200,33 212,25 214,37"
                        fill="#2563EB"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.45, duration: 0.15 }}
                      />
                    </svg>
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-[11px] sm:text-xs whitespace-nowrap tabular-nums">
                      1,000 g = 1 kg
                    </span>
                  </motion.div>
                )}

                {/* Left: kg total + carry */}
                <div className="flex flex-col items-center text-center gap-1.5 relative z-20 tabular-nums">
                  <div className="min-h-[46px] flex items-center justify-center flex-wrap gap-2">
                    <span className="text-3xl sm:text-4xl font-extrabold text-blue-700">
                      = {sumKg} kg
                    </span>
                    {step >= 2 && carryKg > 0 && (
                      <div className="inline-flex items-center gap-1.5">
                        <span className="text-2xl sm:text-3xl font-extrabold text-blue-600">+</span>
                        <motion.span
                          layoutId={`${problem.id}-carry-pill`}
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
                      Add {sumKg} kg + {carryKg} kg
                    </span>
                  )}
                </div>

                {/* Right: g sum + split */}
                <div className="flex flex-col items-center text-center gap-1.5 relative z-20 tabular-nums">
                  <div className="min-h-[46px] flex items-center justify-center">
                    <span
                      className={`font-extrabold transition-all ${
                        step >= 2
                          ? 'text-lg sm:text-xl text-slate-400 line-through decoration-2'
                          : 'text-3xl sm:text-4xl text-amber-700'
                      }`}
                    >
                      = {sumG.toLocaleString()} g
                    </span>
                  </div>

                  {step === 1 && carryKg > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-wrap items-center justify-center gap-1.5"
                    >
                      <span className="text-xl sm:text-2xl font-bold text-slate-400">=</span>
                      <motion.span
                        layoutId={`${problem.id}-carry-pill`}
                        transition={{ type: 'spring', stiffness: 185, damping: 22 }}
                        className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-2xl font-extrabold shadow-xs"
                      >
                        {carryKg} kg
                      </motion.span>
                      <span className="text-xl sm:text-2xl font-bold text-slate-400">+</span>
                      <span className="text-2xl sm:text-3xl font-extrabold text-amber-700">
                        {remG} g
                      </span>
                    </motion.div>
                  )}

                  {step >= 2 && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {!verified && (
                        <>
                          <span className="px-2 py-0.5 rounded-lg border-2 border-dashed border-blue-300 bg-blue-50/60 text-blue-400 text-base sm:text-lg font-bold line-through">
                            {carryKg} kg
                          </span>
                          <span className="text-xl font-bold text-slate-300">+</span>
                        </>
                      )}
                      <span className="text-3xl sm:text-4xl font-extrabold text-amber-700">
                        {remG} g
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Answer Preview Slot on Step 3 */}
              {step >= 3 && (
                <div className="pt-1 flex items-center justify-center gap-3 tabular-nums">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-400">Total =</span>
                  <span
                    className={`px-5 py-1.5 rounded-2xl border-2 text-2xl sm:text-4xl font-extrabold tracking-tight transition-colors ${
                      verified
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {verified ? problem.answerLabel : '? kg ? g'}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderSubVisual = () => {
    const sub = problem.subTerms!;
    const displayTopKg = sub.needsBorrow && step >= 2 ? sub.aKg - 1 : sub.aKg;
    const displayTopG = sub.needsBorrow && step >= 2 ? sub.aG + 1000 : sub.aG;

    return (
      <div className="w-full flex flex-col items-center justify-center min-h-[220px] sm:min-h-[250px]">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key={`${problem.id}-sub-s0`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-2 tabular-nums text-center"
            >
              <span className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                <span className="text-blue-700">{sub.aKg} kg</span>
                {sub.aG > 0 && (
                  <>
                    {' '}
                    <span className="text-amber-600">{sub.aG} g</span>
                  </>
                )}
              </span>
              <span className="text-3xl sm:text-5xl font-bold text-rose-500">−</span>
              <span className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                <span className="text-blue-700">{sub.bKg} kg</span>{' '}
                <span className="text-amber-600">{sub.bG} g</span>
              </span>
            </motion.div>
          ) : (
            <motion.div
              key={`${problem.id}-sub-split`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full flex flex-col items-center gap-3"
            >
              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                {/* Borrow arc when needsBorrow & step === 2 */}
                {sub.needsBorrow && step === 2 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                  >
                    <svg viewBox="0 0 600 90" className="w-full h-full overflow-visible" aria-hidden="true">
                      <motion.path
                        d="M 196 34 Q 300 -10 404 34"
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
                        points="410,36 397,36 403,24"
                        fill="#2563EB"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.45 }}
                      />
                    </svg>
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-[11px] sm:text-xs whitespace-nowrap tabular-nums">
                      Borrow 1 kg = 1,000 g
                    </span>
                  </motion.div>
                )}

                {/* LEFT: Kilograms subtraction */}
                <div className="flex flex-col items-center text-center gap-2 tabular-nums relative z-20">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                    Kilograms (kg)
                  </span>
                  <div className="flex items-center justify-center gap-2 text-2xl sm:text-4xl font-extrabold">
                    {sub.needsBorrow && step >= 2 ? (
                      <>
                        <span className="text-slate-300 line-through text-xl sm:text-2xl">
                          {sub.aKg}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-xl bg-blue-50 border border-blue-300 text-blue-700">
                          {displayTopKg} kg
                        </span>
                      </>
                    ) : (
                      <span className="text-blue-900">{sub.aKg} kg</span>
                    )}
                    <span className="text-rose-500 font-bold">−</span>
                    <span className="text-blue-900">{sub.bKg} kg</span>
                  </div>
                </div>

                {/* RIGHT: Grams subtraction */}
                <div className="flex flex-col items-center text-center gap-2 tabular-nums relative z-20">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                    Grams (g)
                  </span>
                  <div className="flex items-center justify-center gap-2 text-2xl sm:text-4xl font-extrabold">
                    {sub.needsBorrow && step >= 2 ? (
                      <>
                        <span className="text-slate-300 line-through text-xl sm:text-2xl">
                          {sub.aG}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800">
                          {displayTopG.toLocaleString()} g
                        </span>
                      </>
                    ) : (
                      <span className={sub.needsBorrow && step === 1 ? 'text-rose-600' : 'text-amber-800'}>
                        {sub.aG} g
                      </span>
                    )}
                    <span className="text-rose-500 font-bold">−</span>
                    <span className={sub.needsBorrow && step === 1 ? 'text-rose-600' : 'text-amber-800'}>
                      {sub.bG} g
                    </span>
                  </div>
                </div>
              </div>

              {/* Comparison / Guidance Line */}
              <div className="min-h-[36px] flex items-center justify-center text-base sm:text-lg font-bold tabular-nums">
                {step === 1 && (
                  <span className={sub.needsBorrow ? 'text-rose-600' : 'text-emerald-700'}>
                    {sub.needsBorrow
                      ? `${sub.aG} g < ${sub.bG} g → Borrow 1 kg from ${sub.aKg} kg!`
                      : `${sub.aG} g ≥ ${sub.bG} g → Ready to subtract directly!`}
                  </span>
                )}
                {step === 2 && (
                  <span className="text-blue-700">
                    Subtract ({displayTopKg} kg − {sub.bKg} kg) and ({displayTopG.toLocaleString()} g − {sub.bG} g)
                  </span>
                )}
              </div>

              {step >= 3 && (
                <div className="flex items-center justify-center gap-3 tabular-nums">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-400">Left =</span>
                  <span
                    className={`px-5 py-1.5 rounded-2xl border-2 text-2xl sm:text-4xl font-extrabold tracking-tight transition-colors ${
                      verified
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {verified ? problem.answerLabel : '? kg ? g'}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderTwoStepVisual = () => {
    const ts = problem.twoStep!;
    const sumKg = ts.leftKg + ts.addedKg;
    const sumG = ts.leftG + ts.addedG;
    const carryKg = Math.floor(sumG / 1000);
    const remG = sumG % 1000;

    return (
      <div className="w-full flex flex-col items-center justify-center min-h-[220px] sm:min-h-[250px]">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="q7-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-wrap items-center justify-center gap-3 tabular-nums"
            >
              {problem.parts.map((pt, i) => (
                <div
                  key={i}
                  className={`px-4 py-3 rounded-2xl border-2 text-xl sm:text-2xl font-extrabold ${
                    pt.startsWith('−')
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : pt.startsWith('+')
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-blue-50 border-blue-200 text-blue-900'
                  }`}
                >
                  {pt}
                </div>
              ))}
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="q7-s1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center gap-3 text-center tabular-nums"
            >
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-rose-600">
                Part 1 · Subtract Used Flour (Borrow 1 kg = 1,000 g)
              </span>
              <div className="flex flex-wrap items-center justify-center gap-3 text-2xl sm:text-4xl font-extrabold">
                <span className="text-slate-300 line-through text-xl sm:text-2xl">{ts.startKg} kg</span>
                <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-300 text-blue-800">
                  {ts.startKg - 1} kg 1,000 g
                </span>
                <span className="text-rose-500">−</span>
                <span className="text-rose-700">
                  {ts.usedKg} kg {ts.usedG} g
                </span>
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.18 }}
                className="text-3xl sm:text-4xl font-extrabold text-emerald-700"
              >
                = {ts.leftKg} kg {ts.leftG} g left
              </motion.div>
            </motion.div>
          )}

          {step >= 2 && (
            <motion.div
              key="q7-s2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col items-center gap-3 tabular-nums"
            >
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                Part 2 · Add New Flour ({ts.leftKg} kg {ts.leftG} g + {ts.addedKg} kg {ts.addedG} g)
              </span>

              <div className="w-full grid grid-cols-2 gap-6 sm:gap-12 items-start relative">
                <div className="pointer-events-none absolute top-0 bottom-1 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                {!verified && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                  >
                    <svg viewBox="0 0 600 100" className="w-full h-full overflow-visible" aria-hidden="true">
                      <motion.path
                        d="M 402 72 Q 300 6 206 28"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="3"
                        strokeDasharray="7 5"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.55 }}
                      />
                      <motion.polygon
                        points="200,29 212,21 214,33"
                        fill="#2563EB"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.45 }}
                      />
                    </svg>
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-[11px] sm:text-xs whitespace-nowrap">
                      1,000 g = 1 kg
                    </span>
                  </motion.div>
                )}

                <div className="flex flex-col items-center gap-1 relative z-20">
                  <div className="text-xl sm:text-2xl font-bold text-blue-900">
                    {ts.leftKg} kg + {ts.addedKg} kg
                  </div>
                  <div className="flex items-center gap-2 text-2xl sm:text-4xl font-extrabold text-blue-700">
                    <span>= {sumKg} kg</span>
                    <span className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-2xl">
                      + {carryKg} kg
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-1 relative z-20">
                  <div className="text-xl sm:text-2xl font-bold text-amber-800">
                    {ts.leftG} g + {ts.addedG} g
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg sm:text-xl text-slate-400 line-through font-bold">
                      = {sumG.toLocaleString()} g
                    </span>
                    <span className="text-2xl sm:text-4xl font-extrabold text-amber-700">
                      → {remG} g
                    </span>
                  </div>
                </div>
              </div>

              {step >= 3 && (
                <div className="pt-1 flex items-center justify-center gap-3">
                  <span className="text-2xl sm:text-3xl font-bold text-slate-400">Available =</span>
                  <span
                    className={`px-5 py-1.5 rounded-2xl border-2 text-2xl sm:text-4xl font-extrabold tracking-tight transition-colors ${
                      verified
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    {verified ? problem.answerLabel : '? kg ? g'}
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
      {problem.mode === 'add'
        ? renderAddVisual()
        : problem.mode === 'sub'
        ? renderSubVisual()
        : renderTwoStepVisual()}

      {/* Minimal Step Dots */}
      <div className="flex items-center justify-center gap-2" data-no-tap="true">
        {Array.from({ length: TOTAL_PROBLEM_STEPS }).map((_, idx) => (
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
