import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Equal, Fuel, Plus } from 'lucide-react';

export const TOTAL_Q4A_STEPS = 7; // 0..6
export const TOTAL_Q4B_STEPS = 6; // 0..5

/** Clean, modern vector fuel jerrycan with crisp fill bar & zero overlapping text */
const CleanFuelCan: React.FC<{
  amount: string;
  caption: string;
  tone: 'blue' | 'amber' | 'emerald' | 'slate';
  fillPercent: number;
}> = ({ amount, caption, tone, fillPercent }) => {
  const palette = {
    blue: {
      stroke: '#2563EB',
      liquid: '#60A5FA',
      cap: '#1D4ED8',
      text: 'text-blue-800',
    },
    amber: {
      stroke: '#D97706',
      liquid: '#FBBF24',
      cap: '#B45309',
      text: 'text-amber-800',
    },
    emerald: {
      stroke: '#059669',
      liquid: '#34D399',
      cap: '#047857',
      text: 'text-emerald-800',
    },
    slate: {
      stroke: '#64748B',
      liquid: '#CBD5E1',
      cap: '#475569',
      text: 'text-slate-700',
    },
  }[tone];

  const clamped = Math.max(0.08, Math.min(1, fillPercent));
  const liquidTop = 86 - clamped * 56;
  const liquidHeight = 86 - liquidTop;

  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <svg viewBox="0 0 84 96" className="w-20 h-22 sm:w-24 sm:h-26" aria-label={caption}>
        <ellipse cx="42" cy="91" rx="26" ry="4" fill="#CBD5E1" opacity="0.55" />
        {/* Cap */}
        <rect x="18" y="6" width="16" height="9" rx="3" fill={palette.cap} />
        {/* Handle cutout */}
        <path
          d="M18 15 H50 L68 30 V82 Q68 88 61 88 H19 Q12 88 12 82 V22 Q12 15 18 15 Z"
          fill="#F8FAFC"
          stroke={palette.stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Liquid Fill clipped nicely inside tank */}
        <clipPath id={`tank-${tone}-${caption.replace(/\W/g, '')}`}>
          <path d="M15 24 H65 V81 Q65 85 60 85 H20 Q15 85 15 81 Z" />
        </clipPath>
        <g clipPath={`url(#tank-${tone}-${caption.replace(/\W/g, '')})`}>
          <motion.rect
            x="14"
            width="52"
            initial={false}
            animate={{ y: liquidTop, height: liquidHeight }}
            transition={{ duration: 0.35 }}
            fill={palette.liquid}
            opacity="0.88"
          />
        </g>
        {/* Top handle grip */}
        <rect x="40" y="21" width="16" height="8" rx="4" fill="#FFFFFF" stroke={palette.stroke} strokeWidth="2.2" />
        {/* Highlight */}
        <line x1="21" y1="32" x2="21" y2="76" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
      </svg>
      <span className={`text-base sm:text-lg font-extrabold tabular-nums whitespace-nowrap ${palette.text}`}>
        {amount}
      </span>
      <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">{caption}</span>
    </div>
  );
};

/** Clean Fuel Tank Gauge SVG for Q4(b) Step 0 */
const TankGaugeGraphic: React.FC<{
  verified: boolean;
}> = ({ verified }) => (
  <div className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap select-none">
    <CleanFuelCan
      amount={verified ? '3 L 700 ml' : '? L ? ml'}
      caption="Earlier in Tank"
      tone={verified ? 'emerald' : 'slate'}
      fillPercent={verified ? 0.41 : 0.35}
    />
    <Plus size={26} className="text-slate-400 shrink-0 -mt-6" />
    <CleanFuelCan
      amount="5 L 300 ml"
      caption="Sam Filled"
      tone="amber"
      fillPercent={0.59}
    />
    <Equal size={26} className="text-slate-400 shrink-0 -mt-6" />
    <div className="flex flex-col items-center gap-1">
      <div className="w-24 h-22 sm:w-28 sm:h-26 rounded-2xl border-[3px] border-blue-600 bg-slate-50 p-1.5 flex flex-col justify-end relative overflow-hidden">
        <div
          className="w-full rounded-xl bg-blue-500/85 transition-all"
          style={{ height: '90%' }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white drop-shadow-xs">
          <Fuel size={20} className="mb-0.5" />
          <span className="text-lg sm:text-xl font-extrabold tabular-nums">9 L</span>
        </div>
      </div>
      <span className="text-base sm:text-lg font-extrabold text-blue-800 tabular-nums whitespace-nowrap">
        9 L 000 ml
      </span>
      <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Total Now</span>
    </div>
  </div>
);

/** Reusable Step Dots Row */
export const Page20StepDots: React.FC<{
  total: number;
  step: number;
  onChange: (next: number) => void;
}> = ({ total, step, onChange }) => (
  <div className="flex items-center justify-center gap-2 pt-1" data-no-tap="true">
    {Array.from({ length: total }).map((_, idx) => (
      <button
        key={idx}
        type="button"
        aria-label={`Step ${idx + 1}`}
        onClick={() => onChange(idx)}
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
);

/**
 * Q4(a): 2 L 500 ml + 2 L 800 ml = 5 L 300 ml
 * Modeled identically to Page 9's open L | ml split + circled pill + curved carry arc:
 * 0: Clean Fuel Graphic + Big Open Equation (2 L 500 ml + 2 L 800 ml)
 * 1: Split into Litres (L) and Millilitres (ml) columns
 * 2: Add Litres: 2 L + 2 L = 4 L
 * 3: Add Millilitres: 500 ml + 800 ml = 1,300 ml
 * 4: Split 1,300 ml = (1 L) + 300 ml
 * 5: Curved carry arc: 1,000 ml = 1 L carries (+1 L) to Litres column
 * 6: Ask final answer (? L + 300 ml) alongside keypad; verified -> = 5 L 300 ml
 */
export const AnimatedQ4Addition: React.FC<{
  step: number;
  verified: boolean;
}> = ({ step, verified }) => {
  const hints: Record<number, { text: string; tone: string }> = {
    1: { text: 'Separate Litres (L) and Millilitres (ml) into two columns', tone: 'text-blue-700' },
    2: { text: 'Add Litres: 2 L + 2 L = 4 L', tone: 'text-blue-700' },
    3: { text: 'Add Millilitres: 500 ml + 800 ml = 1,300 ml', tone: 'text-amber-700' },
    4: { text: 'Regroup 1,300 ml into 1 L + 300 ml', tone: 'text-amber-700' },
    5: { text: 'Carry +1 L over to Litres (4 L + 1 L)', tone: 'text-blue-700' },
    6: { text: 'Find total Litres and leftover ml on the keypad!', tone: 'text-blue-700' },
  };
  const hint = hints[step];

  return (
    <div className="w-full flex flex-col items-center justify-center select-none">
      <div className="w-full min-h-[260px] sm:min-h-[290px] flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key="q4a-step0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
              className="w-full flex flex-col items-center gap-5"
            >
              <div className="flex items-center justify-center gap-4 sm:gap-8 flex-wrap">
                <CleanFuelCan amount="2 L 500 ml" caption="Tina bought" tone="blue" fillPercent={0.5} />
                <Plus size={26} className="text-slate-400 -mt-6 shrink-0" />
                <CleanFuelCan amount="2 L 800 ml" caption="Sam bought more" tone="amber" fillPercent={0.56} />
                <ArrowRight size={26} className="text-slate-400 -mt-6 shrink-0" />
                <CleanFuelCan
                  amount={verified ? '5 L 300 ml' : '? L ? ml'}
                  caption="Sam's Total"
                  tone={verified ? 'emerald' : 'slate'}
                  fillPercent={verified ? 0.92 : 0.72}
                />
              </div>

              <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 tabular-nums text-center">
                <span className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                  <span className="text-blue-700">2 L</span>{' '}
                  <span className="text-amber-600">500 ml</span>
                </span>
                <span className="text-3xl sm:text-5xl font-bold text-slate-400">+</span>
                <span className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                  <span className="text-blue-700">2 L</span>{' '}
                  <span className="text-amber-600">800 ml</span>
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="q4a-split"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              className="w-full max-w-2xl flex flex-col items-center gap-3 relative"
            >
              {/* TOP PART: Column Headers + Original Addends */}
              <div className="w-full grid grid-cols-2 gap-4 sm:gap-10 items-start relative">
                <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                <div className="flex flex-col items-center text-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                    Litres (L)
                  </span>
                  <div className="text-2xl sm:text-4xl font-extrabold text-blue-900 tabular-nums">
                    2 L <span className="text-slate-400 font-bold">+</span> 2 L
                  </div>
                </div>

                <div className="flex flex-col items-center text-center gap-1.5">
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-600">
                    Millilitres (ml)
                  </span>
                  <div className="text-2xl sm:text-4xl font-extrabold text-amber-800 tabular-nums">
                    500 ml <span className="text-slate-400 font-bold">+</span> 800 ml
                  </div>
                </div>
              </div>

              {/* MIDDLE PART: Sums + Regrouping + Carry Arc */}
              <div className="w-full grid grid-cols-2 gap-4 sm:gap-10 items-start relative min-h-[120px] sm:min-h-[134px]">
                <div className="pointer-events-none absolute top-0 bottom-2 left-1/2 -translate-x-1/2 w-px bg-slate-200/80" />

                <AnimatePresence>
                  {step === 5 && (
                    <motion.div
                      key="q4a-carry-arc"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
                    >
                      <svg viewBox="0 0 600 130" className="w-full h-full overflow-visible" aria-hidden="true">
                        <motion.path
                          d="M 402 92 Q 300 14 206 34"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="3.2"
                          strokeDasharray="7 5"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0.25 }}
                          animate={{ pathLength: 1, opacity: 0.95 }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                        />
                        <motion.polygon
                          points="200,35 212,27 214,39"
                          fill="#2563EB"
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.45, duration: 0.16 }}
                        />
                      </svg>
                      <motion.span
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.18, duration: 0.22 }}
                        className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-bold text-[11px] sm:text-xs whitespace-nowrap tabular-nums"
                      >
                        1,000 ml = 1 L
                      </motion.span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* LEFT: L COLUMN */}
                <div className="flex flex-col items-center text-center gap-2 relative z-20">
                  <div className="min-h-[52px] flex items-center justify-center tabular-nums">
                    {step >= 2 && step <= 5 && (
                      <motion.div
                        key="l-base"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap items-center justify-center gap-2"
                      >
                        <span className="text-3xl sm:text-5xl font-extrabold text-blue-700">
                          = 4 L
                        </span>
                        {step === 5 && (
                          <div className="inline-flex items-center gap-1.5">
                            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600">+</span>
                            <motion.span
                              layoutId="q4a-carry-l-pill"
                              transition={{ type: 'spring', stiffness: 190, damping: 22 }}
                              className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-3xl font-extrabold"
                            >
                              1 L
                            </motion.span>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {step >= 6 && (
                      <motion.div
                        key="l-ask-or-final"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-2"
                      >
                        {verified ? (
                          <span className="text-3xl sm:text-5xl font-extrabold text-emerald-700">
                            = 5 L
                          </span>
                        ) : (
                          <span className="px-3.5 py-1 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50/70 text-blue-700 text-2xl sm:text-3xl font-extrabold">
                            4 L + 1 L = ? L
                          </span>
                        )}
                      </motion.div>
                    )}
                  </div>

                  <div className="min-h-[36px] flex items-center justify-center">
                    {step === 5 && (
                      <span className="text-xs sm:text-sm font-semibold text-blue-600">
                        Carried 1 L from 1,300 ml
                      </span>
                    )}
                  </div>
                </div>

                {/* RIGHT: ml COLUMN */}
                <div className="flex flex-col items-center text-center gap-2 relative z-20">
                  <div className="min-h-[52px] flex items-center justify-center tabular-nums">
                    {step >= 3 && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`font-extrabold transition-all ${
                          step >= 5
                            ? 'text-lg sm:text-2xl text-slate-400 line-through decoration-2'
                            : 'text-3xl sm:text-5xl text-amber-700'
                        }`}
                      >
                        = 1,300 ml
                      </motion.div>
                    )}
                  </div>

                  <div className="min-h-[36px] flex items-center justify-center tabular-nums">
                    {step === 4 && (
                      <motion.div
                        key="ml-split"
                        initial={{ opacity: 0, y: -6, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="flex flex-wrap items-center justify-center gap-1.5"
                      >
                        <span className="text-2xl font-bold text-slate-400">=</span>
                        <motion.span
                          layoutId="q4a-carry-l-pill"
                          transition={{ type: 'spring', stiffness: 190, damping: 22 }}
                          className="px-2.5 py-0.5 rounded-xl bg-blue-600 text-white text-xl sm:text-2xl font-extrabold"
                        >
                          1 L
                        </motion.span>
                        <span className="text-2xl font-bold text-slate-400">+</span>
                        <span className="text-2xl sm:text-3xl font-extrabold text-amber-700">
                          300 ml
                        </span>
                      </motion.div>
                    )}

                    {step === 5 && (
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-xl border-2 border-dashed border-blue-300 bg-blue-50/70 text-blue-400 text-base sm:text-lg font-bold line-through">
                          1 L
                        </span>
                        <span className="text-xl font-bold text-slate-300">+</span>
                        <span className="text-2xl sm:text-3xl font-extrabold text-amber-700">
                          300 ml
                        </span>
                      </div>
                    )}

                    {step >= 6 && (
                      <span
                        className={`text-3xl sm:text-4xl font-extrabold ${
                          verified ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {verified ? '300 ml' : '? ml left'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Micro-hint / Final Output Strip */}
              <div className="h-12 flex items-center justify-center">
                {verified ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-3xl sm:text-4xl font-extrabold text-emerald-700 tabular-nums"
                  >
                    = 5 L 300 ml (5,300 ml)
                  </motion.div>
                ) : (
                  hint && (
                    <div className={`text-base sm:text-xl font-bold tabular-nums text-center ${hint.tone}`}>
                      {hint.text}
                    </div>
                  )
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/**
 * Q4(b): 9 L − 5 L 300 ml = 3 L 700 ml
 * Modeled identically to Page 10's fixed textbook subtraction grid with curved borrow arc:
 * 0: Clean Tank Gauge Visual + Equation (9 L − 5 L 300 ml)
 * 1: Align 9 L 000 ml − 5 L 300 ml in L | ml table; highlight 000 < 300
 * 2: Borrow 1 L from 9 L -> (8), curved arc carries 1 L = 1,000 ml into ml column
 * 3: Subtract ml Ones & Tens: 0 − 0 = 0, 0 − 0 = 0
 * 4: Subtract ml Hundreds: 10 − 3 = 7 -> 700 ml
 * 5: Ask L column: (8) − 5 = ? alongside keypad; verified -> 3 L 700 ml
 */
export const AnimatedQ4Subtraction: React.FC<{
  step: number;
  verified: boolean;
}> = ({ step, verified }) => {
  const borrowedL = step >= 2;
  const solvedOnesTens = step >= 3;
  const solvedHundreds = step >= 4;
  const askLitres = step >= 5;

  const hints: Record<number, { text: string; tone: string }> = {
    1: { text: '000 ml < 300 ml → we need to borrow 1 L', tone: 'text-rose-600' },
    2: { text: 'Borrow 1 L (9 L → 8 L) to add 1,000 ml', tone: 'text-blue-700' },
    3: { text: 'Ones & Tens: 0 − 0 = 0, 0 − 0 = 0', tone: 'text-amber-700' },
    4: { text: 'Hundreds: 10 − 3 = 7 → 700 ml', tone: 'text-amber-700' },
    5: { text: 'Litres: 8 − 5 = ? · Enter L & ml on the keypad!', tone: 'text-blue-700' },
  };
  const hint = hints[step];

  return (
    <div className="w-full flex flex-col items-center justify-center select-none">
      <div className="w-full min-h-[260px] sm:min-h-[290px] flex flex-col items-center justify-center relative">
        <AnimatePresence mode="wait">
          {step === 0 ? (
            <motion.div
              key="q4b-step0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
              className="w-full flex flex-col items-center gap-5"
            >
              <TankGaugeGraphic verified={verified} />
              <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 tabular-nums text-center">
                <span className="text-3xl sm:text-5xl font-extrabold text-blue-700">9 L</span>
                <span className="text-3xl sm:text-5xl font-bold text-rose-500">−</span>
                <span className="text-3xl sm:text-5xl font-extrabold">
                  <span className="text-blue-700">5 L</span>{' '}
                  <span className="text-amber-600">300 ml</span>
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="q4b-table"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24 }}
              className="flex flex-col items-center"
            >
              {/* Headers: L | ml */}
              <div className="grid grid-cols-[40px_54px_24px_48px_48px_48px_48px] sm:grid-cols-[48px_64px_30px_56px_56px_56px_56px] items-center text-center">
                <div />
                <div className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-blue-700 pb-1">
                  L
                </div>
                <div />
                <div className="col-span-4 text-sm sm:text-base font-extrabold uppercase tracking-wider text-amber-700 pb-1">
                  ml
                </div>
              </div>

              <div className="relative grid grid-cols-[40px_54px_24px_48px_48px_48px_48px] sm:grid-cols-[48px_64px_30px_56px_56px_56px_56px] items-center text-center tabular-nums">
                {/* Curved Borrow Arc (Step 2) */}
                <AnimatePresence>
                  {step === 2 && (
                    <motion.div
                      key="q4b-borrow-arc"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="pointer-events-none absolute left-[68px] sm:left-[82px] -top-2 z-20"
                    >
                      <svg viewBox="0 0 140 52" className="w-24 sm:w-28 h-10 overflow-visible">
                        <motion.path
                          d="M 10 34 Q 58 -10 108 32"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="3"
                          strokeDasharray="5 4"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                        />
                        <motion.polygon
                          points="112,34 99,30 106,20"
                          fill="#2563EB"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.42 }}
                        />
                      </svg>
                      <div className="-mt-10 ml-1 text-[11px] sm:text-xs font-extrabold text-blue-700 whitespace-nowrap">
                        1 L = 1,000 ml
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* ROW 1: Borrowed Circles Row -> (8) ... (10) */}
                <div className="h-9 sm:h-11" />
                <div className="h-9 sm:h-11 flex items-center justify-center">
                  {borrowedL && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 flex items-center justify-center text-base sm:text-lg font-extrabold ${
                        step === 5 && !verified
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-blue-50 border-blue-400 text-blue-800'
                      }`}
                    >
                      8
                    </motion.span>
                  )}
                </div>
                <div className="h-9 sm:h-11" />
                <div className="h-9 sm:h-11" />
                <div className="h-9 sm:h-11" />
                <div className="h-9 sm:h-11" />
                <div className="h-9 sm:h-11" />

                {/* ROW 2: Top Minuend (9   [1] 0 0 0) */}
                <div className="h-12 sm:h-14" />
                <div className="h-12 sm:h-14 flex items-center justify-center relative">
                  <span
                    className={`text-3xl sm:text-5xl font-extrabold transition-colors ${
                      borrowedL ? 'text-slate-300' : 'text-blue-900'
                    }`}
                  >
                    9
                  </span>
                  {borrowedL && (
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.24 }}
                      className="absolute w-8 h-1 bg-rose-500 rotate-[-28deg] rounded-full"
                    />
                  )}
                </div>
                <div className="h-12 sm:h-14" />
                {/* ml thousands digit: 1 (appears Step 2) */}
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 4 ? 'bg-amber-50' : ''
                  }`}
                >
                  {borrowedL && (
                    <motion.span
                      initial={{ opacity: 0, x: -30, scale: 0.6 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      transition={{ duration: 0.36, type: 'spring', stiffness: 240, damping: 20 }}
                      className={`text-3xl sm:text-5xl font-extrabold ${
                        step === 2 ? 'text-blue-600' : 'text-amber-800'
                      }`}
                    >
                      1
                    </motion.span>
                  )}
                </div>
                {/* ml hundreds: 0 */}
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 1 ? 'bg-rose-50' : step === 4 ? 'bg-amber-50' : ''
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-5xl font-extrabold ${
                      step === 1 ? 'text-rose-600' : 'text-amber-800'
                    }`}
                  >
                    0
                  </span>
                </div>
                {/* ml tens: 0 */}
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 1 ? 'bg-rose-50' : step === 3 ? 'bg-amber-50' : ''
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-5xl font-extrabold ${
                      step === 1 ? 'text-rose-600' : 'text-amber-800'
                    }`}
                  >
                    0
                  </span>
                </div>
                {/* ml ones: 0 */}
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 1 ? 'bg-rose-50' : step === 3 ? 'bg-amber-50' : ''
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-5xl font-extrabold ${
                      step === 1 ? 'text-rose-600' : 'text-amber-800'
                    }`}
                  >
                    0
                  </span>
                </div>

                {/* ROW 3: Subtrahend (− 5   3 0 0) */}
                <div className="h-12 sm:h-14 flex items-center justify-center text-3xl sm:text-5xl font-extrabold text-rose-600">
                  −
                </div>
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 5 ? 'bg-blue-50' : ''
                  }`}
                >
                  <span className="text-3xl sm:text-5xl font-extrabold text-blue-900">5</span>
                </div>
                <div className="h-12 sm:h-14" />
                <div className="h-12 sm:h-14" />
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 1 || step === 4 ? 'bg-rose-50' : ''
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-5xl font-extrabold ${
                      step === 1 ? 'text-rose-600' : 'text-amber-800'
                    }`}
                  >
                    3
                  </span>
                </div>
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 1 || step === 3 ? 'bg-amber-50' : ''
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-5xl font-extrabold ${
                      step === 1 ? 'text-rose-600' : 'text-amber-800'
                    }`}
                  >
                    0
                  </span>
                </div>
                <div
                  className={`h-12 sm:h-14 flex items-center justify-center rounded-xl transition-colors ${
                    step === 1 || step === 3 ? 'bg-amber-50' : ''
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-5xl font-extrabold ${
                      step === 1 ? 'text-rose-600' : 'text-amber-800'
                    }`}
                  >
                    0
                  </span>
                </div>

                {/* Divider */}
                <div className="col-span-7 h-[3px] bg-slate-800 rounded-full my-1.5" />

                {/* ROW 4: Answer Digits */}
                <div className="h-14 sm:h-16" />
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {verified ? (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-3xl sm:text-5xl font-extrabold text-emerald-700"
                    >
                      3
                    </motion.span>
                  ) : askLitres ? (
                    <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50/70 text-blue-700 text-2xl sm:text-3xl font-extrabold flex items-center justify-center">
                      ?
                    </span>
                  ) : null}
                </div>
                <div className="h-14 sm:h-16" />
                <div className="h-14 sm:h-16" />
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {solvedHundreds && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-5xl font-extrabold text-emerald-700"
                    >
                      7
                    </motion.span>
                  )}
                </div>
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {solvedOnesTens && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-5xl font-extrabold text-emerald-700"
                    >
                      0
                    </motion.span>
                  )}
                </div>
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {solvedOnesTens && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-5xl font-extrabold text-emerald-700"
                    >
                      0
                    </motion.span>
                  )}
                </div>
              </div>

              <div className="h-12 flex items-center justify-center mt-1.5">
                {verified ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-3xl sm:text-4xl font-extrabold text-emerald-700 tabular-nums"
                  >
                    = 3 L 700 ml (3,700 ml)
                  </motion.div>
                ) : (
                  hint && (
                    <div className={`text-base sm:text-xl font-bold tabular-nums text-center ${hint.tone}`}>
                      {hint.text}
                    </div>
                  )
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
