import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const getTotalPage22Steps = (id: string): number => (id === 'b1' ? 4 : 5);

export const PAGE22_STEP_DESCRIPTIONS: Record<string, string[]> = {
  q4: [
    '7 oil drums share 8 L 400 ml equally.',
    'Step 1: Convert 8 L 400 ml into ml: 8,000 + 400 = 8,400 ml.',
    'Step 2: Split 8,400 ml into easy multiples of 7: 7,000 + 1,400.',
    'Step 3: Divide both parts by 7 (7,000 ÷ 7 = 1,000 ml, 1,400 ÷ 7 = 200 ml).',
    'Step 4: Combine into L and ml and enter your answer on the keypad.',
  ],
  q5: [
    'Each buttermilk container holds 1 L 75 ml across 8 containers.',
    'Step 1: Separate Litres (8 × 1 L) and Millilitres (8 × 75 ml).',
    'Step 2: Multiply Litres: 8 × 1 L = 8 L, and split 75 ml into 70 + 5.',
    'Step 3: Multiply ml: (8 × 70) + (8 × 5) = 560 + 40 = 600 ml.',
    'Step 4: Enter total L and ml on the keypad and click Check.',
  ],
  b1: [
    '9 bottles share 6 L 300 ml of mango juice equally.',
    'Step 1: Since 6 L < 9, convert all to ml: 6 L 300 ml = 6,300 ml.',
    'Step 2: Divide 63 hundreds by 9 → 7 hundreds (700 ml).',
    'Step 3: Enter 0 L and ml on the keypad and click Check.',
  ],
  b2: [
    '5 buckets each hold 2 L 250 ml of water.',
    'Step 1: Separate Litres (5 × 2 L) and Millilitres (5 × 250 ml).',
    'Step 2: Multiply each side: 10 L and 1,250 ml.',
    'Step 3: Regroup 1,250 ml → carry +1 L to 10 L, leaving 250 ml.',
    'Step 4: Enter total L (10 + 1) and ml on the keypad.',
  ],
};

export const Page22StepDots: React.FC<{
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

export const Page22AnimatedSteps: React.FC<{
  id: string;
  subStep: number;
  verified: boolean;
}> = ({ id, subStep, verified }) => {
  // Q4: 8 L 400 ml ÷ 7 = 1 L 200 ml
  if (id === 'q4') {
    return (
      <div className="w-full flex flex-col items-center justify-center text-center select-none tabular-nums">
        <AnimatePresence mode="wait">
          {subStep === 0 && (
            <motion.div
              key="p22-q4-0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                <span className="text-blue-700">8 L</span> <span className="text-amber-600">400 ml</span>{' '}
                <span className="text-slate-400">÷</span> <span className="text-purple-700">7</span>
              </div>
              <div className="text-base font-semibold text-slate-500">
                7 equal drums ↔ 8 L 400 ml
              </div>
            </motion.div>
          )}

          {subStep >= 1 && (
            <motion.div
              key="p22-q4-steps"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full flex flex-col items-center gap-2.5"
            >
              <div className="text-lg sm:text-xl font-bold text-slate-700">
                8 L 400 ml = <span className="text-blue-700 font-extrabold">8,400 ml</span>
              </div>

              {subStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full grid grid-cols-2 gap-3 pt-1 border-t border-slate-200/80 relative"
                >
                  <div className="pointer-events-none absolute top-1 bottom-0 left-1/2 -translate-x-1/2 w-px bg-slate-200" />
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                      Part 1
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold text-blue-800">7,000 ml ÷ 7</span>
                    {subStep >= 3 && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-xl sm:text-2xl font-extrabold text-emerald-700"
                      >
                        = 1,000 ml (1 L)
                      </motion.span>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                      Part 2
                    </span>
                    <span className="text-lg sm:text-xl font-extrabold text-amber-700">1,400 ml ÷ 7</span>
                    {subStep >= 3 && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-xl sm:text-2xl font-extrabold text-emerald-700"
                      >
                        {verified ? '= 200 ml' : subStep >= 4 ? '= ? ml' : '= 200 ml'}
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              )}

              {verified && (
                <div className="text-2xl font-extrabold text-emerald-700 pt-1">
                  = 1 L 200 ml
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Q5: 8 × 1 L 75 ml = 8 L 600 ml
  if (id === 'q5') {
    return (
      <div className="w-full flex flex-col items-center justify-center text-center select-none tabular-nums">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <motion.div
              key="p22-q5-0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                <span className="text-purple-700">8</span> <span className="text-slate-400">×</span>{' '}
                <span className="text-blue-700">1 L</span> <span className="text-amber-600">75 ml</span>
              </div>
              <div className="text-base font-semibold text-slate-500">
                Multiply Litres and Millilitres cleanly
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="p22-q5-split"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full grid grid-cols-2 gap-4 relative"
            >
              <div className="pointer-events-none absolute top-1 bottom-1 left-1/2 -translate-x-1/2 w-px bg-slate-200" />
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                  Litres (L)
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-blue-900">8 × 1 L</span>
                {subStep >= 2 && (
                  <motion.span
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl sm:text-3xl font-extrabold text-emerald-700"
                  >
                    = 8 L
                  </motion.span>
                )}
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                  Millilitres (ml)
                </span>
                <span className="text-xl sm:text-2xl font-extrabold text-amber-800">8 × 75 ml</span>
                {subStep === 2 && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm sm:text-base font-bold text-slate-600"
                  >
                    (8 × 70) + (8 × 5)
                  </motion.span>
                )}
                {subStep === 3 && (
                  <motion.span
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-lg sm:text-xl font-extrabold text-amber-700"
                  >
                    560 + 40 = 600 ml
                  </motion.span>
                )}
                {subStep >= 4 && (
                  <span className={`text-2xl sm:text-3xl font-extrabold ${verified ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {verified ? '= 600 ml' : '= ? ml'}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // B1: 6 L 300 ml ÷ 9 = 0 L 700 ml
  if (id === 'b1') {
    return (
      <div className="w-full flex flex-col items-center justify-center text-center select-none tabular-nums">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <motion.div
              key="p22-b1-0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                <span className="text-blue-700">6 L</span> <span className="text-amber-600">300 ml</span>{' '}
                <span className="text-slate-400">÷</span> <span className="text-purple-700">9</span>
              </div>
              <div className="text-base font-semibold text-slate-500">9 equal bottles</div>
            </motion.div>
          ) : (
            <motion.div
              key="p22-b1-steps"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="text-lg sm:text-xl font-bold text-slate-700">
                6 L &lt; 9 → convert: <span className="text-blue-700 font-extrabold">6,300 ml</span>
              </div>
              {subStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl sm:text-3xl font-extrabold text-amber-700"
                >
                  63 hundreds ÷ 9 = <span className={verified ? 'text-emerald-700' : 'text-blue-700'}>
                    {verified ? '700 ml (0 L)' : subStep >= 3 ? '? ml' : '700 ml'}
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // B2: 5 × 2 L 250 ml = 11 L 250 ml (with carry pill + arc)
  return (
    <div className="w-full flex flex-col items-center justify-center text-center select-none tabular-nums">
      <AnimatePresence mode="wait">
        {subStep === 0 ? (
          <motion.div
            key="p22-b2-0"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              <span className="text-purple-700">5</span> <span className="text-slate-400">×</span>{' '}
              <span className="text-blue-700">2 L</span> <span className="text-amber-600">250 ml</span>
            </div>
            <div className="text-base font-semibold text-slate-500">5 full buckets</div>
          </motion.div>
        ) : (
          <motion.div
            key="p22-b2-split"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full grid grid-cols-2 gap-4 relative"
          >
            <div className="pointer-events-none absolute top-1 bottom-1 left-1/2 -translate-x-1/2 w-px bg-slate-200" />
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
                Litres (L)
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-blue-900">5 × 2 L</span>
              {subStep >= 2 && (
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-blue-700">
                    {verified ? '= 11 L' : '= 10 L'}
                  </span>
                  {subStep === 3 && (
                    <span className="px-2 py-0.5 rounded-lg bg-blue-600 text-white text-lg font-extrabold">
                      + 1 L
                    </span>
                  )}
                  {subStep >= 4 && !verified && (
                    <span className="px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-300 text-blue-700 text-lg font-extrabold">
                      + 1 L = ?
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600">
                Millilitres (ml)
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-amber-800">5 × 250 ml</span>
              {subStep >= 2 && (
                <div className="flex flex-col items-center">
                  <span
                    className={`font-extrabold ${
                      subStep >= 3 ? 'text-base text-slate-400 line-through' : 'text-2xl sm:text-3xl text-amber-700'
                    }`}
                  >
                    = 1,250 ml
                  </span>
                  {subStep >= 3 && (
                    <span className="text-xl sm:text-2xl font-extrabold text-emerald-700">
                      {subStep === 3 ? '1 L + 250 ml' : verified ? '250 ml' : '250 ml left'}
                    </span>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
