import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export interface AnimatedWeightSubtractionProps {
  step: number; // 0..7
  onStepChange: (nextStep: number) => void;
}

export const TOTAL_SUBTRACTION_STEPS = 8; // 0..7

/**
 * Step-by-step animated textbook column subtraction for 2 kg 500 g - 1 kg 750 g:
 * 0: Clean column setup (2 kg 500 g - 1 kg 750 g)
 * 1: Compare grams (500 < 750 -> need to borrow 1 kg)
 * 2: Borrow 1 kg from 2 kg -> (1) in kg, curved arrow carries 1 (= 1,000 g) to make 1,500 g
 * 3: Ones column: 0 - 0 = 0
 * 4: Tens column: borrow from 5 -> (4), 0 -> (10), 10 - 5 = 5
 * 5: Hundreds column: borrow from 1 -> (0), (4) -> (14), 14 - 7 = 7
 * 6: Kilograms column: (1) - 1 = 0
 * 7: Final clean answer: = 750 g
 */
export const AnimatedWeightSubtraction: React.FC<AnimatedWeightSubtractionProps> = ({
  step,
  onStepChange,
}) => {
  const borrowedKg = step >= 2;
  const solvedOnes = step >= 3;
  const solvedTens = step >= 4;
  const solvedHundreds = step >= 5;
  const solvedKg = step >= 6;
  const showFinal = step >= 7;

  return (
    <div className="w-full max-w-3xl flex flex-col items-center justify-between gap-5 select-none py-1">
      <div className="w-full min-h-[325px] sm:min-h-[360px] flex flex-col items-center justify-center relative">
        {/* Column Headers: kg | g */}
        <div className="grid grid-cols-[44px_60px_28px_54px_54px_54px_54px] sm:grid-cols-[54px_70px_38px_64px_64px_64px_64px] items-center text-center">
          <div />
          <div className="text-base sm:text-lg font-extrabold uppercase tracking-wider text-blue-700 pb-2">
            kg
          </div>
          <div />
          <div className="col-span-4 text-base sm:text-lg font-extrabold uppercase tracking-wider text-amber-700 pb-2">
            g
          </div>
        </div>

        {/* Main Fixed-Grid Textbook Column Table */}
        <div className="relative grid grid-cols-[44px_60px_28px_54px_54px_54px_54px] sm:grid-cols-[54px_70px_38px_64px_64px_64px_64px] items-center text-center tabular-nums">
          {/* Borrow 1 kg -> 1,000 g Curved Arrow Overlay (Step 2) */}
          <AnimatePresence>
            {step === 2 && (
              <motion.div
                key="borrow-arc"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute left-[76px] sm:left-[92px] -top-2 z-20"
              >
                <svg viewBox="0 0 140 52" className="w-24 sm:w-28 h-11 overflow-visible">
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
                    transition={{ delay: 0.45 }}
                  />
                </svg>
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="-mt-11 ml-2 text-[11px] sm:text-xs font-extrabold text-blue-700 whitespace-nowrap"
                >
                  1 kg = 1,000 g
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ROW 1: Borrowed Circles Row -> (1)   (0)  (14)  (10) */}
          <div className="h-10 sm:h-12" />
          {/* kg borrow: (1) */}
          <div className="h-10 sm:h-12 flex items-center justify-center">
            {borrowedKg && (
              <motion.span
                initial={{ opacity: 0, scale: 0.5, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center text-lg sm:text-xl font-extrabold ${
                  step === 6
                    ? 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-blue-50 border-blue-400 text-blue-800'
                }`}
              >
                1
              </motion.span>
            )}
          </div>
          <div className="h-10 sm:h-12" />
          {/* g thousands borrow: (0) */}
          <div className="h-10 sm:h-12 flex items-center justify-center">
            {solvedHundreds && (
              <motion.span
                initial={{ opacity: 0, scale: 0.5, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 bg-slate-100 border-slate-400 text-slate-700 flex items-center justify-center text-lg sm:text-xl font-extrabold"
              >
                0
              </motion.span>
            )}
          </div>
          {/* g hundreds borrow: (4) at Step 4 -> (14) at Step 5 */}
          <div className="h-10 sm:h-12 flex items-center justify-center">
            {solvedTens && (
              <motion.span
                key={solvedHundreds ? 'b-14' : 'b-4'}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center text-lg sm:text-xl font-extrabold ${
                  step === 5
                    ? 'bg-amber-600 border-amber-600 text-white'
                    : 'bg-amber-50 border-amber-400 text-amber-800'
                }`}
              >
                {solvedHundreds ? '14' : '4'}
              </motion.span>
            )}
          </div>
          {/* g tens borrow: (10) at Step 4 */}
          <div className="h-10 sm:h-12 flex items-center justify-center">
            {solvedTens && (
              <motion.span
                initial={{ opacity: 0, scale: 0.5, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 18 }}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 flex items-center justify-center text-lg sm:text-xl font-extrabold ${
                  step === 4
                    ? 'bg-amber-600 border-amber-600 text-white'
                    : 'bg-amber-50 border-amber-400 text-amber-800'
                }`}
              >
                10
              </motion.span>
            )}
          </div>
          <div className="h-10 sm:h-12" />

          {/* ROW 2: Top Minuend (2   [1] 5 0 0) */}
          <div className="h-14 sm:h-16" />
          {/* kg digit: 2 */}
          <div className="h-14 sm:h-16 flex items-center justify-center relative">
            <span
              className={`text-4xl sm:text-5xl font-extrabold transition-colors ${
                borrowedKg ? 'text-slate-300' : 'text-blue-900'
              }`}
            >
              2
            </span>
            {borrowedKg && (
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.25 }}
                className="absolute w-9 h-1 bg-rose-500 rotate-[-28deg] rounded-full"
              />
            )}
          </div>
          <div className="h-14 sm:h-16" />
          {/* g thousands digit: 1 (appears Step 2, crossed Step 5) */}
          <div className="h-14 sm:h-16 flex items-center justify-center relative">
            {borrowedKg && (
              <motion.span
                initial={{ opacity: 0, x: -34, scale: 0.6 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={{ duration: 0.4, type: 'spring', stiffness: 240, damping: 20 }}
                className={`text-4xl sm:text-5xl font-extrabold ${
                  solvedHundreds
                    ? 'text-slate-300'
                    : step === 2
                    ? 'text-blue-600'
                    : 'text-amber-800'
                }`}
              >
                1
              </motion.span>
            )}
            {solvedHundreds && (
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.25 }}
                className="absolute w-9 h-1 bg-rose-500 rotate-[-28deg] rounded-full"
              />
            )}
          </div>
          {/* g hundreds digit: 5 (crossed Step 4) */}
          <div
            className={`h-14 sm:h-16 flex items-center justify-center relative rounded-xl transition-colors ${
              step === 1 ? 'bg-rose-50' : ''
            }`}
          >
            <span
              className={`text-4xl sm:text-5xl font-extrabold transition-colors ${
                solvedTens ? 'text-slate-300' : step === 1 ? 'text-rose-600' : 'text-amber-800'
              }`}
            >
              5
            </span>
            {solvedTens && (
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.25 }}
                className="absolute w-9 h-1 bg-rose-500 rotate-[-28deg] rounded-full"
              />
            )}
          </div>
          {/* g tens digit: 0 (crossed Step 4) */}
          <div
            className={`h-14 sm:h-16 flex items-center justify-center relative rounded-xl transition-colors ${
              step === 1 ? 'bg-rose-50' : ''
            }`}
          >
            <span
              className={`text-4xl sm:text-5xl font-extrabold transition-colors ${
                solvedTens ? 'text-slate-300' : step === 1 ? 'text-rose-600' : 'text-amber-800'
              }`}
            >
              0
            </span>
            {solvedTens && (
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.25 }}
                className="absolute w-9 h-1 bg-rose-500 rotate-[-28deg] rounded-full"
              />
            )}
          </div>
          {/* g ones digit: 0 */}
          <div
            className={`h-14 sm:h-16 flex items-center justify-center relative rounded-xl transition-colors ${
              step === 1 ? 'bg-rose-50' : step === 3 ? 'bg-amber-50' : ''
            }`}
          >
            <span
              className={`text-4xl sm:text-5xl font-extrabold ${
                step === 1 ? 'text-rose-600' : 'text-amber-800'
              }`}
            >
              0
            </span>
          </div>

          {/* ROW 3: Subtrahend (− 1    7 5 0) */}
          <div className="h-14 sm:h-16 flex items-center justify-center text-4xl sm:text-5xl font-extrabold text-rose-600">
            −
          </div>
          <div
            className={`h-14 sm:h-16 flex items-center justify-center rounded-xl transition-colors ${
              step === 6 ? 'bg-blue-50' : ''
            }`}
          >
            <span className="text-4xl sm:text-5xl font-extrabold text-blue-900">1</span>
          </div>
          <div className="h-14 sm:h-16" />
          <div className="h-14 sm:h-16" />
          <div
            className={`h-14 sm:h-16 flex items-center justify-center rounded-xl transition-colors ${
              step === 1 || step === 5 ? 'bg-rose-50' : ''
            }`}
          >
            <span
              className={`text-4xl sm:text-5xl font-extrabold ${
                step === 1 ? 'text-rose-600' : 'text-amber-800'
              }`}
            >
              7
            </span>
          </div>
          <div
            className={`h-14 sm:h-16 flex items-center justify-center rounded-xl transition-colors ${
              step === 1 || step === 4 ? 'bg-rose-50' : ''
            }`}
          >
            <span
              className={`text-4xl sm:text-5xl font-extrabold ${
                step === 1 ? 'text-rose-600' : 'text-amber-800'
              }`}
            >
              5
            </span>
          </div>
          <div
            className={`h-14 sm:h-16 flex items-center justify-center rounded-xl transition-colors ${
              step === 1 ? 'bg-rose-50' : step === 3 ? 'bg-amber-50' : ''
            }`}
          >
            <span
              className={`text-4xl sm:text-5xl font-extrabold ${
                step === 1 ? 'text-rose-600' : 'text-amber-800'
              }`}
            >
              0
            </span>
          </div>

          {/* Horizontal Divider Bar */}
          <div className="col-span-7 h-[3px] bg-slate-800 rounded-full my-1.5" />

          {/* ROW 4: Answer Digits Row (0   7 5 0) */}
          <div className="h-16 sm:h-20" />
          {/* kg result: 0 */}
          <div className="h-16 sm:h-20 flex items-center justify-center">
            {solvedKg && (
              <motion.span
                initial={{ opacity: 0, y: -10, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="text-4xl sm:text-5xl font-extrabold text-slate-400"
              >
                0
              </motion.span>
            )}
          </div>
          <div className="h-16 sm:h-20" />
          <div className="h-16 sm:h-20" />
          {/* hundreds result: 7 */}
          <div className="h-16 sm:h-20 flex items-center justify-center">
            {solvedHundreds && (
              <motion.span
                initial={{ opacity: 0, y: -10, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
              >
                7
              </motion.span>
            )}
          </div>
          {/* tens result: 5 */}
          <div className="h-16 sm:h-20 flex items-center justify-center">
            {solvedTens && (
              <motion.span
                initial={{ opacity: 0, y: -10, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
              >
                5
              </motion.span>
            )}
          </div>
          {/* ones result: 0 */}
          <div className="h-16 sm:h-20 flex items-center justify-center">
            {solvedOnes && (
              <motion.span
                initial={{ opacity: 0, y: -10, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
              >
                0
              </motion.span>
            )}
          </div>
        </div>

        {/* Clean Micro-Hint / Final Answer Strip Below Table (No Box, No Sparkle) */}
        <div className="h-14 flex items-center justify-center mt-2">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="hint-compare"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xl sm:text-2xl font-bold text-rose-600 tabular-nums"
              >
                500 g &lt; 750 g
              </motion.div>
            )}
            {step === 3 && (
              <motion.div
                key="hint-ones"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xl sm:text-2xl font-bold text-amber-700 tabular-nums"
              >
                0 − 0 = 0
              </motion.div>
            )}
            {step === 4 && (
              <motion.div
                key="hint-tens"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xl sm:text-2xl font-bold text-amber-700 tabular-nums"
              >
                10 − 5 = 5
              </motion.div>
            )}
            {step === 5 && (
              <motion.div
                key="hint-hundreds"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xl sm:text-2xl font-bold text-amber-700 tabular-nums"
              >
                14 − 7 = 7
              </motion.div>
            )}
            {step === 6 && (
              <motion.div
                key="hint-kg"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xl sm:text-2xl font-bold text-blue-700 tabular-nums"
              >
                1 − 1 = 0 kg
              </motion.div>
            )}
            {showFinal && (
              <motion.div
                key="final-sub-ans"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="text-4xl sm:text-5xl font-extrabold text-emerald-700 tabular-nums tracking-tight"
              >
                = 750 g
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Minimal Step Dots Only */}
      <div className="flex items-center justify-center gap-2" data-no-tap="true">
        {Array.from({ length: TOTAL_SUBTRACTION_STEPS }).map((_, idx) => (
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
