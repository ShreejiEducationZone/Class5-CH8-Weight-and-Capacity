import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Equal, Plus } from 'lucide-react';

interface Page21VisualProps {
  partId: string;
  subStep: number;
  verified: boolean;
}

export const getTotalPage21Steps = (partId: string): number => {
  switch (partId) {
    case 'q1':
    case 'q2b':
      return 6;
    case 'q2a':
    case 'q3b':
      return 5;
    default:
      return 4; // q2c, q3a, q3c
  }
};

export const PAGE21_STEP_DESCRIPTIONS: Record<string, string[]> = {
  q1: [
    'Compare all of Riya’s water bottles with Aarav’s bottles.',
    'Step 1: Find Riya’s total water: 2,000 ml + (4 × 500 ml) = 4,000 ml.',
    'Step 2: Find Aarav’s total water: 3 × 750 ml = 2,250 ml (Riya has more).',
    'Step 3: Line up 4,000 − 2,250 and subtract Ones: 0 − 0 = 0.',
    'Step 4: Borrow from Thousands (4 → 3, 9, 10) and subtract Tens: 10 − 5 = 5.',
    'Step 5: Finish Hundreds & Thousands (9 − 2, 3 − 2) and pick the answer.',
  ],
  q2a: [
    'See the 8 milk glasses (360 ml each) and 120 ml left in the bottle.',
    'Step 1: Line up 360 × 8 in Hundreds, Tens, and Ones columns.',
    'Step 2: Multiply Ones: 8 × 0 = 0.',
    'Step 3: Multiply Tens: 8 × 6 = 48 → keep 8, carry +4 to Hundreds.',
    'Step 4: Finish Hundreds (8 × 3 + 4 carry = ?) and pick the matching option.',
  ],
  q2b: [
    'Combine the 2,880 ml in the 8 glasses with the 120 ml left in the bottle.',
    'Step 1: Line up 2,880 + 120 in Th | H | T | O columns.',
    'Step 2: Add Ones: 0 + 0 = 0.',
    'Step 3: Add Tens: 8 + 2 = 10 → keep 0, carry +1 to Hundreds.',
    'Step 4: Add Hundreds: 1 + 8 + 1 = 10 → keep 0, carry +1 to Thousands.',
    'Step 5: Add Thousands (1 + 2 = ?) and pick the total milk.',
  ],
  q2c: [
    'Look at the three 1 L cartons costing ₹40 each.',
    'Step 1: Line up ₹40 × 3 in H | T | O columns.',
    'Step 2: Multiply Ones: 3 × 0 = 0.',
    'Step 3: Multiply Tens (3 × 4 = ?) and pick the total cost.',
  ],
  q3a: [
    'Look at the 5 L orange juice container and 250 ml serving glass.',
    'Step 1: Count how many 250 ml glasses fill 1 L (1,000 ml): 4 glasses.',
    'Step 2: Multiply 5 litres by 4 glasses per litre.',
    'Step 3: Calculate 5 × 4 and pick the total number of glasses.',
  ],
  q3b: [
    'Start with 5 L (5,000 ml) of juice and 10 served glasses.',
    'Step 1: Find juice served in 10 glasses: 10 × 250 ml = 2,500 ml.',
    'Step 2: Line up 5,000 − 2,500 and subtract Ones & Tens: 0 − 0 = 0.',
    'Step 3: Borrow 1 Thousand from 5 → (4) and make 10 Hundreds.',
    'Step 4: Finish Hundreds & Thousands (10 − 5, 4 − 2) and pick juice left.',
  ],
  q3c: [
    'Each 250 ml glass sells for ₹25.',
    'Step 1: Every 1 L fills 4 glasses, so 1 L earns 4 × ₹25 = ₹100.',
    'Step 2: Multiply 5 L × ₹100 (Ones & Tens give 0 0).',
    'Step 3: Multiply Hundreds (5 × 1 = ?) and pick the total earnings.',
  ],
};

export const Page21StepDots: React.FC<{
  total: number;
  step: number;
  onChange: (next: number) => void;
}> = ({ total, step, onChange }) => (
  <div className="flex items-center justify-center gap-2" data-no-tap="true">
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

/** Crisp, large SVG Water Bottle with clean label below (zero border overlap!) */
const WaterBottleSvg: React.FC<{
  label: string;
  size: 'lg' | 'md';
  tone: 'blue' | 'teal';
}> = ({ label, size, tone }) => {
  const isLg = size === 'lg';
  const fill = tone === 'blue' ? '#38BDF8' : '#2DD4BF';
  const rim = tone === 'blue' ? '#0284C7' : '#0D9488';
  const cap = tone === 'blue' ? '#0369A1' : '#0F766E';
  return (
    <div className="flex flex-col items-center gap-1">
      <svg
        viewBox="0 0 76 130"
        className={isLg ? 'w-16 h-28 sm:w-20 sm:h-34' : 'w-12 h-20 sm:w-14 sm:h-24'}
        aria-label={`${label} water bottle`}
      >
        <ellipse cx="38" cy="124" rx="22" ry="4" fill="#CBD5E1" opacity="0.6" />
        <rect x="27" y="4" width="22" height="11" rx="3.5" fill={cap} />
        <path d="M29 15 L47 15 L51 31 L25 31 Z" fill="#E0F2FE" stroke={rim} strokeWidth="2.4" />
        <path
          d="M25 31 Q13 38 13 50 L13 112 Q13 122 24 122 L52 122 Q63 122 63 112 L63 50 Q63 38 51 31 Z"
          fill="#F0F9FF"
          stroke={rim}
          strokeWidth="2.6"
        />
        <path
          d="M15.5 50 L60.5 50 L60.5 111 Q60.5 119.5 51.5 119.5 L24.5 119.5 Q15.5 119.5 15.5 111 Z"
          fill={fill}
          opacity="0.9"
        />
        <ellipse cx="38" cy="50" rx="22.5" ry="4.5" fill="#BAE6FD" />
        <line x1="23" y1="56" x2="23" y2="110" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
      </svg>
      <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums whitespace-nowrap">
        {label}
      </span>
    </div>
  );
};

/** Large, crisp SVG Milk Glass with clean label directly underneath */
const MilkGlassSvg: React.FC<{
  label: string;
  size?: 'lg' | 'md';
  active?: boolean;
  onClick?: () => void;
}> = ({ label, size = 'lg', active = false, onClick }) => {
  const cls = size === 'lg' ? 'w-14 h-18 sm:w-16 sm:h-20' : 'w-11 h-14 sm:w-12 sm:h-16';
  const body = (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 76 86" className={cls} aria-label={`Milk glass ${label}`}>
        <ellipse cx="38" cy="81" rx="21" ry="3.5" fill="#CBD5E1" opacity="0.65" />
        <path
          d="M12 8 L64 8 L55 74 Q54.5 79 49 79 L27 79 Q21.5 79 21 74 Z"
          fill="#DBEAFE"
          stroke={active ? '#2563EB' : '#334155'}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M15.5 24 L60.5 24 L53 73 Q52.5 76.5 48 76.5 L28 76.5 Q23.5 76.5 23 73 Z" fill="#FFFFFF" />
        <ellipse cx="38" cy="24" rx="22.5" ry="4.2" fill="#FEF9C3" stroke={active ? '#2563EB' : '#0284C7'} strokeWidth="2" />
      </svg>
      <span className={`font-bold tabular-nums whitespace-nowrap text-xs sm:text-sm ${active ? 'text-blue-700' : 'text-slate-800'}`}>
        {label}
      </span>
    </div>
  );

  if (!onClick) return body;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl px-1.5 py-1 transition-colors cursor-pointer ${
        active ? 'bg-blue-50 ring-2 ring-blue-500' : 'hover:bg-slate-50'
      }`}
    >
      {body}
    </button>
  );
};

/** Large, crisp SVG Orange Juice Glass with clean label underneath */
const JuiceGlassSvg: React.FC<{
  label?: string;
  size?: 'lg' | 'md';
}> = ({ label = '250 ml', size = 'lg' }) => (
  <div className="flex flex-col items-center gap-1">
    <svg
      viewBox="0 0 70 86"
      className={size === 'lg' ? 'w-14 h-18 sm:w-18 sm:h-22' : 'w-10 h-13 sm:w-12 sm:h-15'}
      aria-label={`Juice glass ${label}`}
    >
      <ellipse cx="35" cy="81" rx="19" ry="3.5" fill="#CBD5E1" opacity="0.6" />
      <path d="M48 4 L39 26" stroke="#EF4444" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M12 16 L58 16 L50 74 Q49.5 78 45 78 L25 78 Q20.5 78 20 74 Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M14.8 30 L55.2 30 L48.5 73 Q48 76 44.5 76 L25.5 76 Q22 76 21.5 73 Z" fill="#F59E0B" />
      <ellipse cx="35" cy="30" rx="20.2" ry="4" fill="#FBBF24" />
    </svg>
    <span className="font-bold tabular-nums whitespace-nowrap text-amber-950 text-xs sm:text-sm">
      {label}
    </span>
  </div>
);

export const Page21Visuals: React.FC<Page21VisualProps> = ({ partId, subStep, verified }) => {
  const [countedGlasses, setCountedGlasses] = useState<number>(0);

  // Q1: Riya vs Aarav's Picnic Water Bottles + Micro-step Th|H|T|O subtraction
  if (partId === 'q1') {
    const borrowed = subStep >= 4;
    const solvedOnes = subStep >= 3;
    const solvedTens = subStep >= 4;
    const askRest = subStep >= 5;

    return (
      <div className="w-full flex flex-col items-center justify-center select-none">
        <AnimatePresence mode="wait">
          {subStep === 0 && (
            <motion.div
              key="q1-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex items-center justify-center gap-5 sm:gap-10 flex-wrap"
            >
              <div className="flex flex-col items-center">
                <div className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">Riya&apos;s Water</div>
                <div className="flex items-end justify-center gap-2">
                  <WaterBottleSvg label="2 L" size="lg" tone="blue" />
                  <Plus size={20} className="text-slate-400 mb-12 shrink-0" />
                  {[0, 1, 2, 3].map((i) => (
                    <WaterBottleSvg key={i} label="500 ml" size="md" tone="blue" />
                  ))}
                </div>
              </div>

              <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-bold text-slate-600 shrink-0">
                vs
              </div>

              <div className="flex flex-col items-center">
                <div className="text-base sm:text-lg font-bold text-slate-900 mb-1.5">Aarav&apos;s Water</div>
                <div className="flex items-end justify-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <WaterBottleSvg key={i} label="750 ml" size="md" tone="teal" />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {(subStep === 1 || subStep === 2) && (
            <motion.div
              key="q1-totals"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-2xl grid grid-cols-2 gap-6 sm:gap-12 relative items-start"
            >
              <div className="pointer-events-none absolute top-2 bottom-2 left-1/2 -translate-x-1/2 w-px bg-slate-200" />
              <div className="flex flex-col items-center text-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-blue-600">
                  Riya Total
                </span>
                <div className="text-xl sm:text-2xl font-bold text-slate-700 tabular-nums">
                  2,000 ml + (4 × 500 ml)
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold text-blue-700 tabular-nums">
                  = 4,000 ml
                </div>
              </div>

              <div className="flex flex-col items-center text-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-teal-600">
                  Aarav Total
                </span>
                {subStep >= 2 ? (
                  <>
                    <div className="text-xl sm:text-2xl font-bold text-slate-700 tabular-nums">
                      3 × 750 ml
                    </div>
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-4xl font-extrabold text-teal-700 tabular-nums"
                    >
                      = 2,250 ml
                    </motion.div>
                  </>
                ) : (
                  <div className="text-lg font-medium text-slate-400 mt-4">Next: find Aarav&apos;s total</div>
                )}
              </div>
            </motion.div>
          )}

          {subStep >= 3 && (
            <motion.div
              key="q1-sub"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center"
            >
              <div className="grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center">
                <div />
                <div className="text-xs sm:text-sm font-extrabold text-purple-700 pb-1">Th</div>
                <div className="text-xs sm:text-sm font-extrabold text-blue-700 pb-1">H</div>
                <div className="text-xs sm:text-sm font-extrabold text-amber-700 pb-1">T</div>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-700 pb-1">O</div>
              </div>

              <div className="relative grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center tabular-nums">
                {/* Borrow row */}
                <div className="h-9 sm:h-10" />
                <div className="h-9 sm:h-10 flex items-center justify-center">
                  {borrowed && (
                    <span className="w-8 h-8 rounded-full border-2 bg-purple-50 border-purple-400 text-purple-800 text-base font-extrabold flex items-center justify-center">
                      3
                    </span>
                  )}
                </div>
                <div className="h-9 sm:h-10 flex items-center justify-center">
                  {borrowed && (
                    <span className="w-8 h-8 rounded-full border-2 bg-blue-50 border-blue-400 text-blue-800 text-base font-extrabold flex items-center justify-center">
                      9
                    </span>
                  )}
                </div>
                <div className="h-9 sm:h-10 flex items-center justify-center">
                  {borrowed && (
                    <span className="w-8 h-8 rounded-full border-2 bg-amber-600 border-amber-600 text-white text-sm font-extrabold flex items-center justify-center">
                      10
                    </span>
                  )}
                </div>
                <div className="h-9 sm:h-10" />

                {/* 4 0 0 0 */}
                <div className="h-12 sm:h-14" />
                {['4', '0', '0', '0'].map((d, ci) => {
                  const crossed = borrowed && ci < 3;
                  const hi = (subStep === 3 && ci === 3) || (subStep === 5 && ci <= 1);
                  return (
                    <div
                      key={`q1t-${ci}`}
                      className={`h-12 sm:h-14 flex items-center justify-center relative rounded-xl ${
                        hi ? 'bg-blue-50' : ''
                      }`}
                    >
                      <span
                        className={`text-3xl sm:text-4xl font-extrabold ${
                          crossed ? 'text-slate-300' : 'text-slate-900'
                        }`}
                      >
                        {d}
                      </span>
                      {crossed && (
                        <span className="absolute w-7 h-0.5 bg-rose-500 rotate-[-28deg] rounded-full" />
                      )}
                    </div>
                  );
                })}

                {/* - 2 2 5 0 */}
                <div className="h-12 sm:h-14 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-rose-600">
                  −
                </div>
                {['2', '2', '5', '0'].map((d, ci) => (
                  <div
                    key={`q1b-${ci}`}
                    className={`h-12 sm:h-14 flex items-center justify-center rounded-xl ${
                      (subStep === 3 && ci === 3) || (subStep === 5 && ci <= 1) ? 'bg-blue-50' : ''
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl font-extrabold text-amber-800">{d}</span>
                  </div>
                ))}

                <div className="col-span-5 h-[3px] bg-slate-800 rounded-full my-1" />

                {/* Answer row */}
                <div className="h-12 sm:h-14" />
                {['1', '7', '5', '0'].map((ansD, ci) => {
                  const show = verified || (ci === 3 && solvedOnes) || (ci === 2 && solvedTens);
                  const ask = !verified && askRest && ci <= 1;
                  return (
                    <div key={`q1a-${ci}`} className="h-12 sm:h-14 flex items-center justify-center">
                      {show ? (
                        <motion.span
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-3xl sm:text-4xl font-extrabold text-emerald-700"
                        >
                          {ansD}
                        </motion.span>
                      ) : ask ? (
                        <span className="w-10 h-10 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700 text-2xl font-extrabold flex items-center justify-center">
                          ?
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="mt-1 text-base sm:text-lg font-bold text-center tabular-nums text-blue-700">
                {verified
                  ? '1,750 ml = 1 L 750 ml (Riya filled more)'
                  : subStep === 3
                  ? 'Ones: 0 − 0 = 0'
                  : subStep === 4
                  ? 'Borrow across zeros → Tens: 10 − 5 = 5'
                  : 'Hundreds: 9 − 2 = ? · Thousands: 3 − 2 = ?'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Q2(a): Milk Poured into 8 Glasses (8 × 360 ml = 2,880 ml)
  if (partId === 'q2a') {
    const solvedO = subStep >= 2;
    const solvedT = subStep >= 3;
    const askHT = subStep >= 4;

    return (
      <div className="w-full flex flex-col items-center justify-center select-none">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <motion.div
              key="q2a-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex flex-col items-center gap-2"
            >
              <div className="flex items-center justify-center gap-6 sm:gap-12 w-full">
                <div className="grid grid-cols-4 gap-2 sm:gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <MilkGlassSvg
                      key={i}
                      label="360 ml"
                      size="lg"
                      active={i < countedGlasses}
                      onClick={() => setCountedGlasses((prev) => (prev === i + 1 ? 0 : i + 1))}
                    />
                  ))}
                </div>

                <div className="flex flex-col items-center shrink-0">
                  <svg viewBox="0 0 88 128" className="w-20 h-28 sm:w-22 sm:h-32" aria-label="120 ml left in bottle">
                    <ellipse cx="44" cy="122" rx="26" ry="4.5" fill="#CBD5E1" opacity="0.6" />
                    <rect x="32" y="6" width="24" height="10" rx="3" fill="#64748B" />
                    <path d="M32 16 L56 16 L66 42 L66 110 Q66 120 56 120 L32 120 Q22 120 22 110 L22 42 Z" fill="#E0F2FE" stroke="#475569" strokeWidth="2.6" />
                    <path d="M25 90 L63 90 L63 109 Q63 117 55 117 L33 117 Q25 117 25 109 Z" fill="#FFFFFF" />
                    <ellipse cx="44" cy="90" rx="19" ry="3.5" fill="#FEF9C3" stroke="#0284C7" strokeWidth="2" />
                  </svg>
                  <span className="text-sm sm:text-base font-bold text-slate-900 tabular-nums">120 ml left</span>
                </div>
              </div>
              <div className="text-sm sm:text-base font-semibold text-blue-700 tabular-nums">
                {countedGlasses > 0
                  ? `Counted ${countedGlasses} glass${countedGlasses > 1 ? 'es' : ''} = ${(countedGlasses * 360).toLocaleString()} ml`
                  : '8 equal glasses (360 ml each) · Tap any glass to count'}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="q2a-mul"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center"
            >
              <div className="grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center">
                <div />
                <div className="text-xs sm:text-sm font-extrabold text-purple-700 pb-1">Th</div>
                <div className="text-xs sm:text-sm font-extrabold text-blue-700 pb-1">H</div>
                <div className="text-xs sm:text-sm font-extrabold text-amber-700 pb-1">T</div>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-700 pb-1">O</div>
              </div>

              <div className="relative grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center tabular-nums">
                {subStep === 3 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="pointer-events-none absolute left-[106px] sm:left-[124px] -top-2 z-20"
                  >
                    <svg viewBox="0 0 110 44" className="w-20 h-9 overflow-visible">
                      <motion.path
                        d="M 86 30 Q 48 -8 14 26"
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="3"
                        strokeDasharray="5 4"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.45 }}
                      />
                      <polygon points="10,28 22,23 16,14" fill="#2563EB" />
                    </svg>
                  </motion.div>
                )}

                {/* Carry row */}
                <div className="h-9" />
                <div className="h-9" />
                <div className="h-9 flex items-center justify-center">
                  {solvedT && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-base font-extrabold ${
                        subStep === 4 && !verified
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-blue-50 border-blue-400 text-blue-800'
                      }`}
                    >
                      +4
                    </motion.span>
                  )}
                </div>
                <div className="h-9" />
                <div className="h-9" />

                {/* Top 3 6 0 */}
                <div className="h-12 sm:h-14" />
                <div className="h-12 sm:h-14" />
                <div className={`h-12 sm:h-14 flex items-center justify-center rounded-xl ${subStep === 4 ? 'bg-blue-50' : ''}`}>
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">3</span>
                </div>
                <div className={`h-12 sm:h-14 flex items-center justify-center rounded-xl ${subStep === 3 ? 'bg-amber-50' : ''}`}>
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">6</span>
                </div>
                <div className={`h-12 sm:h-14 flex items-center justify-center rounded-xl ${subStep === 2 ? 'bg-amber-50' : ''}`}>
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">0</span>
                </div>

                {/* × 8 */}
                <div className="h-12 sm:h-14 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-blue-600">
                  ×
                </div>
                <div className="h-12 sm:h-14" />
                <div className="h-12 sm:h-14" />
                <div className="h-12 sm:h-14" />
                <div className="h-12 sm:h-14 flex items-center justify-center">
                  <span className="text-3xl sm:text-4xl font-extrabold text-blue-800">8</span>
                </div>

                <div className="col-span-5 h-[3px] bg-slate-800 rounded-full my-1" />

                {/* Result: [? or 2] [? or 8] [8] [0] */}
                <div className="h-12 sm:h-14" />
                {['2', '8', '8', '0'].map((ansD, ci) => {
                  const show = verified || (ci === 3 && solvedO) || (ci === 2 && solvedT);
                  const ask = !verified && askHT && ci <= 1;
                  return (
                    <div key={`q2aa-${ci}`} className="h-12 sm:h-14 flex items-center justify-center">
                      {show ? (
                        <motion.span
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-3xl sm:text-4xl font-extrabold text-emerald-700"
                        >
                          {ansD}
                        </motion.span>
                      ) : ask ? (
                        <span className="w-10 h-10 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700 text-2xl font-extrabold flex items-center justify-center">
                          ?
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="mt-1 text-base sm:text-lg font-bold tabular-nums text-blue-700">
                {verified
                  ? '= 2,880 ml'
                  : subStep === 1
                  ? 'Line up 360 and × 8 by place value'
                  : subStep === 2
                  ? 'Ones: 8 × 0 = 0'
                  : subStep === 3
                  ? 'Tens: 8 × 6 = 48 → keep 8, carry +4'
                  : 'Hundreds: (8 × 3) + 4 = ?'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Q2(b): 2,880 + 120 = 3,000 ml
  if (partId === 'q2b') {
    const solvedO = subStep >= 2;
    const solvedT = subStep >= 3;
    const solvedH = subStep >= 4;
    const askTh = subStep >= 5;

    return (
      <div className="w-full flex flex-col items-center justify-center select-none">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <motion.div
              key="q2b-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex items-center justify-center gap-5 sm:gap-9 flex-wrap"
            >
              <div className="flex flex-col items-center">
                <div className="grid grid-cols-2 gap-1.5">
                  {[0, 1, 2, 3].map((i) => (
                    <MilkGlassSvg key={i} label="360 ml" size="md" />
                  ))}
                </div>
                <div className="mt-1 text-base font-bold text-blue-700 tabular-nums">2,880 ml (8 glasses)</div>
              </div>
              <Plus size={28} className="text-slate-400 shrink-0" />
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 92 138" className="w-20 h-30 sm:w-24 sm:h-34" aria-label="120 ml left">
                  <ellipse cx="46" cy="132" rx="28" ry="5" fill="#CBD5E1" opacity="0.6" />
                  <rect x="33" y="6" width="26" height="10" rx="3" fill="#64748B" />
                  <path d="M33 16 L59 16 L70 46 L70 118 Q70 128 60 128 L32 128 Q22 128 22 118 L22 46 Z" fill="#DBEAFE" stroke="#334155" strokeWidth="2.8" />
                  <path d="M25 94 L67 94 L67 117 Q67 125 59 125 L33 125 Q25 125 25 117 Z" fill="#FFFFFF" />
                  <ellipse cx="46" cy="94" rx="21" ry="4" fill="#FEF9C3" stroke="#0284C7" strokeWidth="2" />
                </svg>
                <div className="mt-1 text-base font-bold text-blue-700 tabular-nums">120 ml left</div>
              </div>
              <Equal size={28} className="text-slate-400 shrink-0" />
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-800 tabular-nums">? ml</div>
            </motion.div>
          ) : (
            <motion.div
              key="q2b-add"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center"
            >
              <div className="grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center">
                <div />
                <div className="text-xs sm:text-sm font-extrabold text-purple-700 pb-1">Th</div>
                <div className="text-xs sm:text-sm font-extrabold text-blue-700 pb-1">H</div>
                <div className="text-xs sm:text-sm font-extrabold text-amber-700 pb-1">T</div>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-700 pb-1">O</div>
              </div>

              <div className="grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center tabular-nums">
                {/* Carry row */}
                <div className="h-9" />
                <div className="h-9 flex items-center justify-center">
                  {solvedH && (
                    <span className="w-8 h-8 rounded-full border-2 bg-purple-600 border-purple-600 text-white text-sm font-extrabold flex items-center justify-center">
                      +1
                    </span>
                  )}
                </div>
                <div className="h-9 flex items-center justify-center">
                  {solvedT && (
                    <span className="w-8 h-8 rounded-full border-2 bg-blue-600 border-blue-600 text-white text-sm font-extrabold flex items-center justify-center">
                      +1
                    </span>
                  )}
                </div>
                <div className="h-9" />
                <div className="h-9" />

                {/* 2 8 8 0 */}
                <div className="h-12 sm:h-14" />
                {['2', '8', '8', '0'].map((d, ci) => (
                  <div
                    key={`q2bt-${ci}`}
                    className={`h-12 sm:h-14 flex items-center justify-center rounded-xl ${
                      subStep === 5 && ci === 0
                        ? 'bg-purple-50'
                        : subStep === 4 && ci === 1
                        ? 'bg-blue-50'
                        : subStep === 3 && ci === 2
                        ? 'bg-amber-50'
                        : ''
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">{d}</span>
                  </div>
                ))}

                {/* + 1 2 0 */}
                <div className="h-12 sm:h-14 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-blue-600">
                  +
                </div>
                <div className="h-12 sm:h-14" />
                {['1', '2', '0'].map((d, ci) => (
                  <div key={`q2bb-${ci}`} className="h-12 sm:h-14 flex items-center justify-center">
                    <span className="text-3xl sm:text-4xl font-extrabold text-blue-800">{d}</span>
                  </div>
                ))}

                <div className="col-span-5 h-[3px] bg-slate-800 rounded-full my-1" />

                {/* Result: [? or 3] [0] [0] [0] */}
                <div className="h-12 sm:h-14" />
                {['3', '0', '0', '0'].map((ansD, ci) => {
                  const show =
                    verified ||
                    (ci === 3 && solvedO) ||
                    (ci === 2 && solvedT) ||
                    (ci === 1 && solvedH);
                  const ask = !verified && askTh && ci === 0;
                  return (
                    <div key={`q2ba-${ci}`} className="h-12 sm:h-14 flex items-center justify-center">
                      {show ? (
                        <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700">{ansD}</span>
                      ) : ask ? (
                        <span className="w-10 h-10 rounded-xl border-2 border-dashed border-purple-400 bg-purple-50 text-purple-700 text-2xl font-extrabold flex items-center justify-center">
                          ?
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="mt-1 text-base sm:text-lg font-bold tabular-nums text-blue-700">
                {verified
                  ? '= 3,000 ml (3 L)'
                  : subStep === 1
                  ? 'Line up 2,880 and + 120'
                  : subStep === 2
                  ? 'Ones: 0 + 0 = 0'
                  : subStep === 3
                  ? 'Tens: 8 + 2 = 10 → keep 0, carry +1'
                  : subStep === 4
                  ? 'Hundreds: 1 + 8 + 1 = 10 → keep 0, carry +1'
                  : 'Thousands: 1 + 2 = ?'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Q2(c): Cost of 3 Litres Milk (3 × ₹40 = ₹120)
  if (partId === 'q2c') {
    const solvedO = subStep >= 2;
    const askHT = subStep >= 3;

    return (
      <div className="w-full flex flex-col items-center justify-center select-none">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <motion.div
              key="q2c-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex items-center justify-center gap-4 sm:gap-7 flex-wrap"
            >
              {[1, 2, 3].map((n) => (
                <React.Fragment key={n}>
                  <svg viewBox="0 0 112 148" className="w-22 h-30 sm:w-28 sm:h-36" aria-label={`1 litre milk carton ${n}`}>
                    <ellipse cx="56" cy="142" rx="34" ry="5" fill="#CBD5E1" opacity="0.6" />
                    <path d="M22 38 L56 14 L90 38 Z" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.8" strokeLinejoin="round" />
                    <rect x="44" y="6" width="24" height="9" rx="2.5" fill="#1D4ED8" />
                    <rect x="22" y="38" width="68" height="100" rx="6" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.8" />
                    <rect x="24" y="80" width="64" height="38" fill="#DBEAFE" />
                    <text x="56" y="65" textAnchor="middle" className="fill-slate-900 font-bold" style={{ fontSize: '23px' }}>
                      1 L
                    </text>
                    <text x="56" y="106" textAnchor="middle" className="fill-emerald-800 font-bold tabular-nums" style={{ fontSize: '20px' }}>
                      ₹40
                    </text>
                  </svg>
                  {n < 3 && <Plus size={24} className="text-slate-400 shrink-0" />}
                </React.Fragment>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="q2c-mul"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center"
            >
              <div className="grid grid-cols-[44px_60px_60px_60px] sm:grid-cols-[52px_68px_68px_68px] items-center text-center">
                <div />
                <div className="text-xs sm:text-sm font-extrabold text-blue-700 pb-1">H</div>
                <div className="text-xs sm:text-sm font-extrabold text-amber-700 pb-1">T</div>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-700 pb-1">O</div>
              </div>

              <div className="grid grid-cols-[44px_60px_60px_60px] sm:grid-cols-[52px_68px_68px_68px] items-center text-center tabular-nums">
                <div className="h-13 sm:h-15" />
                <div className="h-13 sm:h-15" />
                <div className={`h-13 sm:h-15 flex items-center justify-center rounded-xl ${subStep === 3 ? 'bg-blue-50' : ''}`}>
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">4</span>
                </div>
                <div className={`h-13 sm:h-15 flex items-center justify-center rounded-xl ${subStep === 2 ? 'bg-amber-50' : ''}`}>
                  <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">0</span>
                </div>

                <div className="h-13 sm:h-15 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-blue-600">
                  ×
                </div>
                <div className="h-13 sm:h-15" />
                <div className="h-13 sm:h-15" />
                <div className="h-13 sm:h-15 flex items-center justify-center">
                  <span className="text-3xl sm:text-4xl font-extrabold text-blue-800">3</span>
                </div>

                <div className="col-span-4 h-[3px] bg-slate-800 rounded-full my-1" />

                <div className="h-13 sm:h-15 flex items-center justify-center text-2xl font-extrabold text-emerald-700">
                  ₹
                </div>
                {['1', '2', '0'].map((ansD, ci) => {
                  const show = verified || (ci === 2 && solvedO);
                  const ask = !verified && askHT && ci <= 1;
                  return (
                    <div key={`q2ca-${ci}`} className="h-13 sm:h-15 flex items-center justify-center">
                      {show ? (
                        <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700">{ansD}</span>
                      ) : ask ? (
                        <span className="w-10 h-10 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700 text-2xl font-extrabold flex items-center justify-center">
                          ?
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="mt-1 text-base sm:text-lg font-bold tabular-nums text-blue-700">
                {verified
                  ? '= ₹120'
                  : subStep === 1
                  ? 'Line up ₹40 × 3 by place value'
                  : subStep === 2
                  ? 'Ones: 3 × 0 = 0'
                  : 'Tens: 3 × 4 tens = ?'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Q3(a): Orange Juice Stall Glasses (5 L ÷ 250 ml = 20 glasses)
  if (partId === 'q3a') {
    return (
      <div className="w-full flex flex-col items-center justify-center select-none">
        <AnimatePresence mode="wait">
          {subStep === 0 && (
            <motion.div
              key="q3a-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex items-center justify-center gap-6 sm:gap-12"
            >
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 156 176" className="w-30 h-36 sm:w-36 sm:h-42" aria-label="5 litre orange juice container">
                  <ellipse cx="78" cy="170" rx="52" ry="6" fill="#CBD5E1" opacity="0.6" />
                  <rect x="44" y="6" width="68" height="16" rx="5" fill="#B45309" />
                  <rect x="26" y="22" width="104" height="142" rx="18" fill="#FEF3C7" stroke="#92400E" strokeWidth="3.2" />
                  <rect x="30" y="40" width="96" height="120" rx="14" fill="#F59E0B" />
                  <ellipse cx="78" cy="40" rx="48" ry="6.5" fill="#FBBF24" />
                  <text x="78" y="102" textAnchor="middle" className="fill-white font-bold" style={{ fontSize: '32px' }}>
                    5 L
                  </text>
                </svg>
                <span className="mt-1 text-base font-bold text-amber-900 tabular-nums">5,000 ml total</span>
              </div>

              <ArrowRight size={28} className="text-amber-600 shrink-0" />

              <div className="flex items-end gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <JuiceGlassSvg key={i} label="250 ml" size="lg" />
                ))}
              </div>
            </motion.div>
          )}

          {subStep >= 1 && (
            <motion.div
              key="q3a-steps"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-2xl flex flex-col items-center gap-4 text-center"
            >
              <div className="flex items-center justify-center gap-3 flex-wrap text-2xl sm:text-3xl font-extrabold tabular-nums">
                <span className="text-amber-700">1 L (1,000 ml)</span>
                <span className="text-slate-400">=</span>
                <span className="text-blue-700">4 × 250 ml</span>
                <span className="text-slate-400">→</span>
                <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-800">
                  4 glasses per L
                </span>
              </div>

              {subStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-center gap-4 text-3xl sm:text-5xl font-extrabold tabular-nums mt-2"
                >
                  <span className="text-amber-700">5 L</span>
                  <span className="text-slate-400">×</span>
                  <span className="text-blue-700">4 glasses</span>
                  <span className="text-slate-400">=</span>
                  <span className={verified ? 'text-emerald-700' : 'text-blue-700'}>
                    {verified ? '20 glasses' : subStep >= 3 ? '? glasses' : '…'}
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Q3(b): Juice Left After 10 Glasses (5,000 − 2,500 = 2,500 ml)
  if (partId === 'q3b') {
    const solvedOT = subStep >= 2;
    const borrowed = subStep >= 3;
    const askRest = subStep >= 4;

    return (
      <div className="w-full flex flex-col items-center justify-center select-none">
        <AnimatePresence mode="wait">
          {subStep === 0 && (
            <motion.div
              key="q3b-s0"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex items-center justify-center gap-6 sm:gap-12"
            >
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 156 176" className="w-28 h-34 sm:w-34 sm:h-40" aria-label="5 litre jar">
                  <ellipse cx="78" cy="170" rx="52" ry="6" fill="#CBD5E1" opacity="0.6" />
                  <rect x="44" y="6" width="68" height="16" rx="5" fill="#B45309" />
                  <rect x="26" y="22" width="104" height="142" rx="18" fill="#FFFBEB" stroke="#92400E" strokeWidth="3.2" />
                  <rect x="30" y="100" width="96" height="60" rx="12" fill="#F59E0B" />
                  <ellipse cx="78" cy="100" rx="48" ry="6" fill="#FBBF24" />
                </svg>
                <span className="mt-1 text-base font-bold text-amber-900 tabular-nums">5,000 ml</span>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <JuiceGlassSvg key={i} label="250 ml" size="md" />
                ))}
              </div>
            </motion.div>
          )}

          {subStep === 1 && (
            <motion.div
              key="q3b-s1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <span className="text-sm font-extrabold uppercase tracking-wider text-amber-700">
                10 Served Glasses
              </span>
              <div className="text-3xl sm:text-5xl font-extrabold tabular-nums">
                <span className="text-blue-700">10</span> <span className="text-slate-400">×</span>{' '}
                <span className="text-amber-700">250 ml</span> <span className="text-slate-400">=</span>{' '}
                <span className="text-rose-600">2,500 ml</span>
              </div>
            </motion.div>
          )}

          {subStep >= 2 && (
            <motion.div
              key="q3b-sub"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center"
            >
              <div className="grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center">
                <div />
                <div className="text-xs sm:text-sm font-extrabold text-purple-700 pb-1">Th</div>
                <div className="text-xs sm:text-sm font-extrabold text-blue-700 pb-1">H</div>
                <div className="text-xs sm:text-sm font-extrabold text-amber-700 pb-1">T</div>
                <div className="text-xs sm:text-sm font-extrabold text-emerald-700 pb-1">O</div>
              </div>

              <div className="grid grid-cols-[40px_54px_54px_54px_54px] sm:grid-cols-[48px_62px_62px_62px_62px] items-center text-center tabular-nums">
                <div className="h-9" />
                <div className="h-9 flex items-center justify-center">
                  {borrowed && (
                    <span className="w-8 h-8 rounded-full border-2 bg-purple-50 border-purple-400 text-purple-800 text-base font-extrabold flex items-center justify-center">
                      4
                    </span>
                  )}
                </div>
                <div className="h-9 flex items-center justify-center">
                  {borrowed && (
                    <span className="w-8 h-8 rounded-full border-2 bg-blue-600 border-blue-600 text-white text-sm font-extrabold flex items-center justify-center">
                      10
                    </span>
                  )}
                </div>
                <div className="h-9" />
                <div className="h-9" />

                <div className="h-12 sm:h-14" />
                {['5', '0', '0', '0'].map((d, ci) => {
                  const crossed = borrowed && ci < 2;
                  return (
                    <div
                      key={`q3bt-${ci}`}
                      className={`h-12 sm:h-14 flex items-center justify-center relative rounded-xl ${
                        subStep === 4 && ci <= 1 ? 'bg-blue-50' : ''
                      }`}
                    >
                      <span
                        className={`text-3xl sm:text-4xl font-extrabold ${
                          crossed ? 'text-slate-300' : 'text-slate-900'
                        }`}
                      >
                        {d}
                      </span>
                      {crossed && (
                        <span className="absolute w-7 h-0.5 bg-rose-500 rotate-[-28deg] rounded-full" />
                      )}
                    </div>
                  );
                })}

                <div className="h-12 sm:h-14 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-rose-600">
                  −
                </div>
                {['2', '5', '0', '0'].map((d, ci) => (
                  <div key={`q3bb-${ci}`} className="h-12 sm:h-14 flex items-center justify-center">
                    <span className="text-3xl sm:text-4xl font-extrabold text-amber-800">{d}</span>
                  </div>
                ))}

                <div className="col-span-5 h-[3px] bg-slate-800 rounded-full my-1" />

                <div className="h-12 sm:h-14" />
                {['2', '5', '0', '0'].map((ansD, ci) => {
                  const show = verified || (ci >= 2 && solvedOT);
                  const ask = !verified && askRest && ci <= 1;
                  return (
                    <div key={`q3ba-${ci}`} className="h-12 sm:h-14 flex items-center justify-center">
                      {show ? (
                        <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700">{ansD}</span>
                      ) : ask ? (
                        <span className="w-10 h-10 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700 text-2xl font-extrabold flex items-center justify-center">
                          ?
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="mt-1 text-base sm:text-lg font-bold tabular-nums text-blue-700">
                {verified
                  ? '= 2,500 ml left'
                  : subStep === 2
                  ? 'Ones & Tens: 0 − 0 = 0'
                  : subStep === 3
                  ? 'Borrow 1 Th → (4) in Th and (10) in Hundreds'
                  : 'Hundreds: 10 − 5 = ? · Thousands: 4 − 2 = ?'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Q3(c): Juice Stall Earnings (5 L × ₹100 = ₹500)
  const solvedOT = subStep >= 2;
  const askH = subStep >= 3;

  return (
    <div className="w-full flex flex-col items-center justify-center select-none">
      <AnimatePresence mode="wait">
        {subStep === 0 ? (
          <motion.div
            key="q3c-s0"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full flex items-center justify-center gap-5 sm:gap-9 flex-wrap"
          >
            <div className="flex flex-col items-center">
              <JuiceGlassSvg label="250 ml" size="lg" />
              <div className="mt-1 text-lg font-bold text-emerald-700 tabular-nums">1 glass = ₹25</div>
            </div>
            <ArrowRight size={24} className="text-slate-400 shrink-0" />
            <div className="flex items-center gap-2.5">
              {[1, 2, 3, 4, 5].map((l) => (
                <div key={l} className="flex flex-col items-center gap-1">
                  <svg viewBox="0 0 68 82" className="w-13 h-17 sm:w-15 sm:h-20" aria-label={`Litre ${l}`}>
                    <rect x="10" y="10" width="48" height="66" rx="10" fill="#F59E0B" stroke="#92400E" strokeWidth="2.5" />
                    <ellipse cx="34" cy="10" rx="24" ry="4" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
                    <text x="34" y="48" textAnchor="middle" className="fill-white font-bold" style={{ fontSize: '18px' }}>
                      1 L
                    </text>
                  </svg>
                  <span className="text-xs sm:text-sm font-bold text-emerald-700 tabular-nums">4 × ₹25</span>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="q3c-mul"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="text-lg sm:text-xl font-bold text-emerald-700 tabular-nums">
              1 L = 4 glasses × ₹25 = ₹100
            </div>

            {subStep >= 2 && (
              <div className="flex flex-col items-center">
                <div className="grid grid-cols-[44px_58px_58px_58px] sm:grid-cols-[52px_66px_66px_66px] items-center text-center">
                  <div />
                  <div className="text-xs sm:text-sm font-extrabold text-blue-700 pb-1">H</div>
                  <div className="text-xs sm:text-sm font-extrabold text-amber-700 pb-1">T</div>
                  <div className="text-xs sm:text-sm font-extrabold text-emerald-700 pb-1">O</div>
                </div>
                <div className="grid grid-cols-[44px_58px_58px_58px] sm:grid-cols-[52px_66px_66px_66px] items-center text-center tabular-nums">
                  <div className="h-12 sm:h-14" />
                  <div className={`h-12 sm:h-14 flex items-center justify-center rounded-xl ${subStep === 3 ? 'bg-blue-50' : ''}`}>
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">1</span>
                  </div>
                  <div className="h-12 sm:h-14 flex items-center justify-center">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">0</span>
                  </div>
                  <div className="h-12 sm:h-14 flex items-center justify-center">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">0</span>
                  </div>

                  <div className="h-12 sm:h-14 flex items-center justify-center text-3xl sm:text-4xl font-extrabold text-blue-600">
                    ×
                  </div>
                  <div className="h-12 sm:h-14" />
                  <div className="h-12 sm:h-14" />
                  <div className="h-12 sm:h-14 flex items-center justify-center">
                    <span className="text-3xl sm:text-4xl font-extrabold text-blue-800">5</span>
                  </div>

                  <div className="col-span-4 h-[3px] bg-slate-800 rounded-full my-1" />

                  <div className="h-12 sm:h-14 flex items-center justify-center text-2xl font-extrabold text-emerald-700">
                    ₹
                  </div>
                  {['5', '0', '0'].map((ansD, ci) => {
                    const show = verified || (ci >= 1 && solvedOT);
                    const ask = !verified && askH && ci === 0;
                    return (
                      <div key={`q3ca-${ci}`} className="h-12 sm:h-14 flex items-center justify-center">
                        {show ? (
                          <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700">{ansD}</span>
                        ) : ask ? (
                          <span className="w-10 h-10 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50 text-blue-700 text-2xl font-extrabold flex items-center justify-center">
                            ?
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
