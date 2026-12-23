import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bike, Bus, Car, Gauge, Truck } from 'lucide-react';

export interface PetrolRowInfo {
  id: string;
  vehicle: string;
  count: number;
  litresEach: number;
  totalLitres: number;
}

export const PETROL_ROWS: PetrolRowInfo[] = [
  { id: 'truck', vehicle: 'Truck', count: 3, litresEach: 500, totalLitres: 1500 },
  { id: 'bus', vehicle: 'Bus', count: 6, litresEach: 300, totalLitres: 1800 },
  { id: 'car', vehicle: 'Car', count: 10, litresEach: 50, totalLitres: 500 },
  { id: 'auto', vehicle: 'Auto Rickshaw', count: 12, litresEach: 8, totalLitres: 96 },
  { id: 'two', vehicle: 'Two-wheeler', count: 25, litresEach: 5, totalLitres: 125 },
];

export const getTotalPumpSubSteps = (id: string): number => (id === 'qb' ? 7 : 6);

export const VehicleIcon: React.FC<{ id: string; size?: number }> = ({ id, size = 22 }) => {
  switch (id) {
    case 'truck':
      return <Truck size={size} className="text-amber-700 shrink-0" />;
    case 'bus':
      return <Bus size={size} className="text-blue-700 shrink-0" />;
    case 'car':
      return <Car size={size} className="text-emerald-700 shrink-0" />;
    case 'auto':
      return <Gauge size={size} className="text-purple-700 shrink-0" />;
    default:
      return <Bike size={size} className="text-slate-700 shrink-0" />;
  }
};

export const VEHICLE_ACCENTS: Record<
  string,
  { bg: string; border: string; badge: string; text: string }
> = {
  truck: {
    bg: 'bg-amber-50/70',
    border: 'border-amber-200',
    badge: 'bg-amber-100 text-amber-900 border-amber-300',
    text: 'text-amber-900',
  },
  bus: {
    bg: 'bg-blue-50/70',
    border: 'border-blue-200',
    badge: 'bg-blue-100 text-blue-900 border-blue-300',
    text: 'text-blue-900',
  },
  car: {
    bg: 'bg-emerald-50/70',
    border: 'border-emerald-200',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    text: 'text-emerald-900',
  },
  auto: {
    bg: 'bg-purple-50/70',
    border: 'border-purple-200',
    badge: 'bg-purple-100 text-purple-900 border-purple-300',
    text: 'text-purple-900',
  },
  two: {
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    badge: 'bg-slate-100 text-slate-900 border-slate-300',
    text: 'text-slate-900',
  },
};

export const PumpStepDots: React.FC<{
  totalSteps: number;
  subStep: number;
  onChange: (next: number) => void;
}> = ({ totalSteps, subStep, onChange }) => (
  <div className="flex items-center justify-center gap-2 pt-1" data-no-tap="true">
    {Array.from({ length: totalSteps }).map((_, idx) => (
      <button
        key={idx}
        type="button"
        aria-label={`Step ${idx + 1}`}
        onClick={() => onChange(idx)}
        className={`h-2.5 rounded-full transition-all cursor-pointer ${
          idx === subStep
            ? 'w-7 bg-blue-600'
            : idx < subStep
            ? 'w-2.5 bg-emerald-500'
            : 'w-2.5 bg-slate-300 hover:bg-slate-400'
        }`}
      />
    ))}
  </div>
);

/** Compact Step 0 Fleet Banner for multiplication rows */
const Step0FleetIntro: React.FC<{
  id: string;
  count: number;
  litresEach: number;
}> = ({ id, count, litresEach }) => {
  const accent = VEHICLE_ACCENTS[id] ?? VEHICLE_ACCENTS.truck;
  const colsClass =
    count <= 3
      ? 'grid-cols-3 max-w-md'
      : count <= 6
      ? 'grid-cols-3 max-w-md'
      : count <= 10
      ? 'grid-cols-5 max-w-xl'
      : count <= 12
      ? 'grid-cols-4 max-w-lg'
      : 'grid-cols-5 max-w-xl';

  return (
    <motion.div
      key={`s0-${id}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24 }}
      className="w-full flex flex-col items-center gap-6"
    >
      <div className={`grid ${colsClass} w-full gap-2`}>
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className={`rounded-xl border ${accent.badge} py-1.5 px-2 flex items-center justify-center gap-1.5 bg-white`}
          >
            <VehicleIcon id={id} size={count > 12 ? 15 : 18} />
            <span className={`${count > 12 ? 'text-xs' : 'text-sm'} font-bold tabular-nums`}>
              {litresEach} L
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-baseline justify-center gap-4 tabular-nums text-center">
        <span className="text-4xl sm:text-6xl font-extrabold text-blue-700">{count}</span>
        <span className="text-4xl sm:text-6xl font-bold text-slate-400">×</span>
        <span className="text-4xl sm:text-6xl font-extrabold text-amber-600">{litresEach} L</span>
      </div>
    </motion.div>
  );
};

interface MulColumnConfig {
  headers: string[]; // e.g. ['Th', 'H', 'T', 'O'] or ['T', 'O']
  topDigits: (string | null)[];
  botDigits: (string | null)[];
  /** Which step triggers each column (from right to left): O=2, T=3, H=4 */
  cols: {
    header: string;
    answerDigit: string;
    revealAtStep: number; // reveal digit before keypad (or when verified if final)
    askAtStep?: number; // show '?' at this step until verified
    carryIn?: { value: string; fromStep: number; activeAtStep: number };
  }[];
  /** Optional curved carry arrow between two columns */
  carryArc?: {
    showAtStep: number;
    label: string;
    colSpanLeftOffset: string;
  };
  hints: Record<number, { text: string; tone?: 'blue' | 'amber' | 'rose' }>;
  finalLabel: string;
}

const MUL_CONFIGS: Record<string, MulColumnConfig> = {
  truck: {
    headers: ['Th', 'H', 'T', 'O'],
    topDigits: [null, '5', '0', '0'],
    botDigits: [null, null, null, '3'],
    cols: [
      { header: 'Th', answerDigit: '1', revealAtStep: 99, askAtStep: 4 },
      { header: 'H', answerDigit: '5', revealAtStep: 99, askAtStep: 4 },
      { header: 'T', answerDigit: '0', revealAtStep: 3 },
      { header: 'O', answerDigit: '0', revealAtStep: 2 },
    ],
    hints: {
      1: { text: 'Line up 500 and × 3 by place value', tone: 'blue' },
      2: { text: 'Ones: 3 × 0 = 0', tone: 'amber' },
      3: { text: 'Tens: 3 × 0 = 0', tone: 'amber' },
      4: { text: 'Hundreds: 3 × 5 = ?', tone: 'blue' },
    },
    finalLabel: '= 1,500 L',
  },
  bus: {
    headers: ['Th', 'H', 'T', 'O'],
    topDigits: [null, '3', '0', '0'],
    botDigits: [null, null, null, '6'],
    cols: [
      { header: 'Th', answerDigit: '1', revealAtStep: 99, askAtStep: 4 },
      { header: 'H', answerDigit: '8', revealAtStep: 99, askAtStep: 4 },
      { header: 'T', answerDigit: '0', revealAtStep: 3 },
      { header: 'O', answerDigit: '0', revealAtStep: 2 },
    ],
    hints: {
      1: { text: 'Line up 300 and × 6 by place value', tone: 'blue' },
      2: { text: 'Ones: 6 × 0 = 0', tone: 'amber' },
      3: { text: 'Tens: 6 × 0 = 0', tone: 'amber' },
      4: { text: 'Hundreds: 6 × 3 = ?', tone: 'blue' },
    },
    finalLabel: '= 1,800 L',
  },
  car: {
    headers: ['H', 'T', 'O'],
    topDigits: [null, '5', '0'],
    botDigits: [null, '1', '0'],
    cols: [
      { header: 'H', answerDigit: '5', revealAtStep: 99, askAtStep: 4 },
      { header: 'T', answerDigit: '0', revealAtStep: 3 },
      { header: 'O', answerDigit: '0', revealAtStep: 2 },
    ],
    hints: {
      1: { text: 'Multiply 50 by 10 (1 ten)', tone: 'blue' },
      2: { text: 'Ones: 0 comes in the Ones place', tone: 'amber' },
      3: { text: 'Tens: 1 × 0 = 0 (digits shift left by 1 place)', tone: 'amber' },
      4: { text: 'Hundreds: 1 × 5 = ?', tone: 'blue' },
    },
    finalLabel: '= 500 L',
  },
  auto: {
    headers: ['T', 'O'],
    topDigits: ['1', '2'],
    botDigits: [null, '8'],
    cols: [
      {
        header: 'T',
        answerDigit: '9',
        revealAtStep: 99,
        askAtStep: 4,
        carryIn: { value: '1', fromStep: 3, activeAtStep: 4 },
      },
      { header: 'O', answerDigit: '6', revealAtStep: 3 },
    ],
    carryArc: {
      showAtStep: 3,
      label: '16 = 1 ten + 6',
      colSpanLeftOffset: 'left-[72px] sm:left-[86px]',
    },
    hints: {
      1: { text: 'Line up 12 and × 8 into Tens & Ones', tone: 'blue' },
      2: { text: 'Ones: 8 × 2 = 16', tone: 'amber' },
      3: { text: 'Keep 6 in Ones, carry 1 ten over!', tone: 'blue' },
      4: { text: 'Tens: (8 × 1) + 1 carry = ?', tone: 'blue' },
    },
    finalLabel: '= 96 L',
  },
  two: {
    headers: ['H', 'T', 'O'],
    topDigits: [null, '2', '5'],
    botDigits: [null, null, '5'],
    cols: [
      { header: 'H', answerDigit: '1', revealAtStep: 99, askAtStep: 4 },
      {
        header: 'T',
        answerDigit: '2',
        revealAtStep: 99,
        askAtStep: 4,
        carryIn: { value: '2', fromStep: 3, activeAtStep: 4 },
      },
      { header: 'O', answerDigit: '5', revealAtStep: 3 },
    ],
    carryArc: {
      showAtStep: 3,
      label: '25 = 2 tens + 5',
      colSpanLeftOffset: 'left-[118px] sm:left-[144px]',
    },
    hints: {
      1: { text: 'Line up 25 and × 5 by place value', tone: 'blue' },
      2: { text: 'Ones: 5 × 5 = 25', tone: 'amber' },
      3: { text: 'Keep 5 in Ones, carry 2 tens over!', tone: 'blue' },
      4: { text: 'Tens & Hundreds: (5 × 2) + 2 carry = ?', tone: 'blue' },
    },
    finalLabel: '= 125 L',
  },
};

const ColumnHeaderColor: Record<string, string> = {
  Th: 'text-purple-700',
  H: 'text-blue-700',
  T: 'text-amber-700',
  O: 'text-emerald-700',
};

export const AnimatedPetrolMultiply: React.FC<{
  id: string;
  count: number;
  litresEach: number;
  subStep: number;
  verified: boolean;
}> = ({ id, count, litresEach, subStep, verified }) => {
  const cfg = MUL_CONFIGS[id] ?? MUL_CONFIGS.truck;
  const nCols = cfg.headers.length;
  const gridColsStyle =
    nCols === 4
      ? 'grid-cols-[44px_56px_56px_56px_56px] sm:grid-cols-[54px_66px_66px_66px_66px]'
      : nCols === 3
      ? 'grid-cols-[44px_60px_60px_60px] sm:grid-cols-[54px_72px_72px_72px]'
      : 'grid-cols-[44px_66px_66px] sm:grid-cols-[54px_78px_78px]';

  const hasAnyCarry = cfg.cols.some((c) => Boolean(c.carryIn));
  const hint = cfg.hints[Math.min(subStep, 4)];

  // Determine which column is currently highlighted
  const getColHighlight = (colIdx: number) => {
    const revIdx = nCols - 1 - colIdx; // 0 = Ones, 1 = Tens, 2 = Hundreds
    if (subStep === 2 && revIdx === 0) return 'bg-amber-50';
    if (subStep === 3 && revIdx === 1 && id !== 'auto' && id !== 'two') return 'bg-amber-50';
    if (subStep === 3 && revIdx === 0 && (id === 'auto' || id === 'two')) return 'bg-blue-50';
    if (subStep === 4 && revIdx >= (id === 'auto' || id === 'two' || id === 'car' ? 1 : 2)) {
      return 'bg-blue-50';
    }
    return '';
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center gap-3 select-none">
      <div className="w-full min-h-[290px] sm:min-h-[320px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <Step0FleetIntro id={id} count={count} litresEach={litresEach} />
          ) : (
            <motion.div
              key={`mul-table-${id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center"
            >
              {/* Place Value Headers */}
              <div className={`grid ${gridColsStyle} items-center text-center`}>
                <div />
                {cfg.headers.map((h) => (
                  <div
                    key={h}
                    className={`text-sm sm:text-base font-extrabold uppercase tracking-wider pb-1.5 ${
                      ColumnHeaderColor[h] ?? 'text-slate-600'
                    }`}
                  >
                    {h}
                  </div>
                ))}
              </div>

              {/* Column Multiplication Grid */}
              <div className={`relative grid ${gridColsStyle} items-center text-center tabular-nums`}>
                {/* Curved Carry Arc (for 12x8 and 25x5) */}
                <AnimatePresence>
                  {cfg.carryArc && subStep === cfg.carryArc.showAtStep && (
                    <motion.div
                      key="mul-carry-arc"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className={`pointer-events-none absolute ${cfg.carryArc.colSpanLeftOffset} -top-2 z-20`}
                    >
                      <svg viewBox="0 0 110 48" className="w-20 sm:w-24 h-10 overflow-visible">
                        <motion.path
                          d="M 88 32 Q 48 -10 12 28"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="3"
                          strokeDasharray="5 4"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.5, ease: 'easeOut' }}
                        />
                        <motion.polygon
                          points="8,30 20,25 14,16"
                          fill="#2563EB"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.4 }}
                        />
                      </svg>
                      <div className="-mt-10 ml-1 text-[11px] sm:text-xs font-extrabold text-blue-700 whitespace-nowrap">
                        {cfg.carryArc.label}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* ROW 1: Carry Circles Row (if any) */}
                {hasAnyCarry && (
                  <>
                    <div className="h-10 sm:h-11" />
                    {cfg.cols.map((col) => {
                      const showCarry = col.carryIn && subStep >= col.carryIn.fromStep;
                      const isActiveCarry = col.carryIn && subStep === col.carryIn.activeAtStep;
                      return (
                        <div key={`c-${col.header}`} className="h-10 sm:h-11 flex items-center justify-center">
                          {showCarry && col.carryIn && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.5, y: 6 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                              className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-base sm:text-lg font-extrabold ${
                                isActiveCarry && !verified
                                  ? 'bg-blue-600 border-blue-600 text-white'
                                  : 'bg-blue-50 border-blue-400 text-blue-800'
                              }`}
                            >
                              +{col.carryIn.value}
                            </motion.span>
                          )}
                        </div>
                      );
                    })}
                  </>
                )}

                {/* ROW 2: Top Factor */}
                <div className="h-14 sm:h-16" />
                {cfg.topDigits.map((d, ci) => (
                  <div
                    key={`t-${ci}`}
                    className={`h-14 sm:h-16 flex items-center justify-center rounded-xl transition-colors ${getColHighlight(
                      ci
                    )}`}
                  >
                    {d !== null && (
                      <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">{d}</span>
                    )}
                  </div>
                ))}

                {/* ROW 3: × Bottom Factor */}
                <div className="h-14 sm:h-16 flex items-center justify-center text-4xl sm:text-5xl font-extrabold text-blue-600">
                  ×
                </div>
                {cfg.botDigits.map((d, ci) => (
                  <div
                    key={`b-${ci}`}
                    className={`h-14 sm:h-16 flex items-center justify-center rounded-xl transition-colors ${getColHighlight(
                      ci
                    )}`}
                  >
                    {d !== null && (
                      <span className="text-4xl sm:text-5xl font-extrabold text-blue-800">{d}</span>
                    )}
                  </div>
                ))}

                {/* Divider Bar */}
                <div
                  style={{ gridColumn: `span ${nCols + 1} / span ${nCols + 1}` }}
                  className="h-[3px] bg-slate-800 rounded-full my-1.5"
                />

                {/* ROW 4: Answer Digits */}
                <div className="h-14 sm:h-16" />
                {cfg.cols.map((col, ci) => {
                  const isShown = verified || subStep >= col.revealAtStep;
                  const isAsking = !verified && col.askAtStep !== undefined && subStep >= col.askAtStep;
                  return (
                    <div
                      key={`a-${col.header}-${ci}`}
                      className="h-14 sm:h-16 flex items-center justify-center"
                    >
                      {isShown ? (
                        <motion.span
                          initial={{ opacity: 0, y: -10, scale: 0.8 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                          className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
                        >
                          {col.answerDigit}
                        </motion.span>
                      ) : isAsking ? (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50/70 text-blue-700 text-2xl sm:text-3xl font-extrabold flex items-center justify-center"
                        >
                          ?
                        </motion.span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {/* Micro-Hint or Final Verified Output */}
              <div className="h-12 flex items-center justify-center mt-2">
                <AnimatePresence mode="wait">
                  {verified ? (
                    <motion.div
                      key="mul-verified"
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-3xl sm:text-4xl font-extrabold text-emerald-700 tabular-nums"
                    >
                      {cfg.finalLabel}
                    </motion.div>
                  ) : (
                    hint && (
                      <motion.div
                        key={`hint-${id}-${subStep}`}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`text-lg sm:text-2xl font-bold tabular-nums ${
                          hint.tone === 'amber'
                            ? 'text-amber-700'
                            : hint.tone === 'rose'
                            ? 'text-rose-600'
                            : 'text-blue-700'
                        }`}
                      >
                        {hint.text}
                      </motion.div>
                    )
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/** Slide 7 (Question a): Micro-step column subtraction 1,800 L − 1,500 L */
export const AnimatedPetrolSubtract: React.FC<{
  subStep: number;
  verified: boolean;
}> = ({ subStep, verified }) => {
  const solvedOnes = subStep >= 2;
  const solvedTens = subStep >= 3;
  const askRest = subStep >= 4;

  const colHints: Record<number, { text: string; tone: string }> = {
    1: { text: 'Line up 1,800 L and − 1,500 L by place value', tone: 'text-blue-700' },
    2: { text: 'Ones: 0 − 0 = 0', tone: 'text-amber-700' },
    3: { text: 'Tens: 0 − 0 = 0', tone: 'text-amber-700' },
    4: { text: 'Hundreds: 8 − 5 = ? · Thousands: 1 − 1 = 0', tone: 'text-blue-700' },
  };
  const hint = colHints[Math.min(subStep, 4)];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center gap-3 select-none">
      <div className="w-full min-h-[290px] sm:min-h-[320px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <motion.div
              key="qa-s0"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
              className="w-full flex flex-col items-center gap-6"
            >
              <div className="flex items-center justify-center gap-8 sm:gap-12">
                <div className="flex flex-col items-center gap-1.5">
                  <Bus size={34} className="text-blue-700" />
                  <span className="text-2xl sm:text-3xl font-extrabold text-blue-800 tabular-nums">
                    1,800 L
                  </span>
                  <span className="text-sm font-semibold text-slate-500">6 Buses</span>
                </div>
                <span className="text-2xl font-bold text-slate-400">vs</span>
                <div className="flex flex-col items-center gap-1.5">
                  <Truck size={34} className="text-amber-700" />
                  <span className="text-2xl sm:text-3xl font-extrabold text-amber-800 tabular-nums">
                    1,500 L
                  </span>
                  <span className="text-sm font-semibold text-slate-500">3 Trucks</span>
                </div>
              </div>

              <div className="text-4xl sm:text-6xl font-extrabold tabular-nums text-center">
                <span className="text-blue-700">1,800 L</span>{' '}
                <span className="text-rose-500">−</span>{' '}
                <span className="text-amber-700">1,500 L</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="qa-table"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center"
            >
              <div className="grid grid-cols-[44px_56px_56px_56px_56px] sm:grid-cols-[54px_66px_66px_66px_66px] items-center text-center">
                <div />
                <div className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-purple-700 pb-1.5">Th</div>
                <div className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-blue-700 pb-1.5">H</div>
                <div className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-amber-700 pb-1.5">T</div>
                <div className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-emerald-700 pb-1.5">O</div>
              </div>

              <div className="grid grid-cols-[44px_56px_56px_56px_56px] sm:grid-cols-[54px_66px_66px_66px_66px] items-center text-center tabular-nums">
                {/* 1 8 0 0 */}
                <div className="h-14 sm:h-16" />
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 4 ? 'bg-blue-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">1</span>
                </div>
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 4 ? 'bg-blue-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">8</span>
                </div>
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 3 ? 'bg-amber-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">0</span>
                </div>
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 2 ? 'bg-amber-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">0</span>
                </div>

                {/* - 1 5 0 0 */}
                <div className="h-14 sm:h-16 flex items-center justify-center text-4xl sm:text-5xl font-extrabold text-rose-600">
                  −
                </div>
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 4 ? 'bg-blue-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-amber-800">1</span>
                </div>
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 4 ? 'bg-blue-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-amber-800">5</span>
                </div>
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 3 ? 'bg-amber-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-amber-800">0</span>
                </div>
                <div className={`h-14 sm:h-16 flex items-center justify-center rounded-xl ${subStep === 2 ? 'bg-amber-50' : ''}`}>
                  <span className="text-4xl sm:text-5xl font-extrabold text-amber-800">0</span>
                </div>

                {/* Divider */}
                <div className="col-span-5 h-[3px] bg-slate-800 rounded-full my-1.5" />

                {/* Result Row */}
                <div className="h-14 sm:h-16" />
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {verified && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-4xl sm:text-5xl font-extrabold text-slate-400"
                    >
                      0
                    </motion.span>
                  )}
                </div>
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {verified ? (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
                    >
                      3
                    </motion.span>
                  ) : askRest ? (
                    <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 border-dashed border-blue-400 bg-blue-50/70 text-blue-700 text-2xl sm:text-3xl font-extrabold flex items-center justify-center">
                      ?
                    </span>
                  ) : null}
                </div>
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {solvedTens && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
                    >
                      0
                    </motion.span>
                  )}
                </div>
                <div className="h-14 sm:h-16 flex items-center justify-center">
                  {solvedOnes && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-4xl sm:text-5xl font-extrabold text-emerald-700"
                    >
                      0
                    </motion.span>
                  )}
                </div>
              </div>

              <div className="h-12 flex items-center justify-center mt-2">
                {verified ? (
                  <div className="text-3xl sm:text-4xl font-extrabold text-emerald-700 tabular-nums">
                    = 300 L
                  </div>
                ) : (
                  hint && (
                    <div className={`text-lg sm:text-2xl font-bold tabular-nums ${hint.tone}`}>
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

/** Slide 8 (Question b): Micro-step column addition 1,500 + 1,800 + 500 + 96 + 125 = 4,021 L */
export const AnimatedPetrolTotalAdd: React.FC<{
  subStep: number;
  verified: boolean;
}> = ({ subStep, verified }) => {
  const solvedOnes = subStep >= 2;
  const solvedTens = subStep >= 3;
  const solvedHundreds = subStep >= 4;
  const askThousands = subStep >= 5;

  const colHints: Record<number, { text: string; tone: string }> = {
    1: { text: 'Align all 5 tanks in Th | H | T | O columns', tone: 'text-blue-700' },
    2: { text: 'Ones: 6 + 5 = 11 → keep 1, carry +1 to Tens', tone: 'text-amber-700' },
    3: { text: 'Tens: 1 + 9 + 2 = 12 → keep 2, carry +1 to Hundreds', tone: 'text-amber-700' },
    4: { text: 'Hundreds: 1 + 5 + 8 + 5 + 1 = 20 → keep 0, carry +2 to Th', tone: 'text-blue-700' },
    5: { text: 'Thousands: 2 (carry) + 1 + 1 = ?', tone: 'text-blue-700' },
  };
  const hint = colHints[Math.min(subStep, 5)];

  const addRows: (string | null)[][] = [
    ['1', '5', '0', '0'],
    ['1', '8', '0', '0'],
    [null, '5', '0', '0'],
    [null, null, '9', '6'],
    [null, '1', '2', '5'],
  ];

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center justify-center gap-2 select-none">
      <div className="w-full min-h-[295px] sm:min-h-[330px] flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {subStep === 0 ? (
            <motion.div
              key="qb-s0"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
              className="w-full flex flex-col items-center gap-5"
            >
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 w-full">
                {PETROL_ROWS.map((r) => {
                  const acc = VEHICLE_ACCENTS[r.id];
                  return (
                    <div
                      key={r.id}
                      className={`rounded-xl border ${acc.border} ${acc.bg} p-2.5 flex flex-col items-center text-center gap-1`}
                    >
                      <VehicleIcon id={r.id} size={20} />
                      <span className="text-xs font-semibold text-slate-700">{r.vehicle}</span>
                      <span className={`text-base font-bold tabular-nums ${acc.text}`}>
                        {r.totalLitres.toLocaleString()} L
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="text-2xl sm:text-4xl font-extrabold text-slate-900 tabular-nums text-center">
                1,500 + 1,800 + 500 + 96 + 125
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="qb-table"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col items-center"
            >
              {/* Headers */}
              <div className="grid grid-cols-[38px_48px_48px_48px_48px] sm:grid-cols-[46px_58px_58px_58px_58px] items-center text-center">
                <div />
                <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-purple-700 pb-1">Th</div>
                <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-blue-700 pb-1">H</div>
                <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-amber-700 pb-1">T</div>
                <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-emerald-700 pb-1">O</div>
              </div>

              <div className="grid grid-cols-[38px_48px_48px_48px_48px] sm:grid-cols-[46px_58px_58px_58px_58px] items-center text-center tabular-nums">
                {/* Carry Row */}
                <div className="h-8 sm:h-9" />
                <div className="h-8 sm:h-9 flex items-center justify-center">
                  {solvedHundreds && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-sm sm:text-base font-extrabold ${
                        subStep === 5 && !verified
                          ? 'bg-purple-600 border-purple-600 text-white'
                          : 'bg-purple-50 border-purple-400 text-purple-800'
                      }`}
                    >
                      +2
                    </motion.span>
                  )}
                </div>
                <div className="h-8 sm:h-9 flex items-center justify-center">
                  {solvedTens && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-sm sm:text-base font-extrabold ${
                        subStep === 4
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-blue-50 border-blue-400 text-blue-800'
                      }`}
                    >
                      +1
                    </motion.span>
                  )}
                </div>
                <div className="h-8 sm:h-9 flex items-center justify-center">
                  {solvedOnes && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-sm sm:text-base font-extrabold ${
                        subStep === 3
                          ? 'bg-amber-600 border-amber-600 text-white'
                          : 'bg-amber-50 border-amber-400 text-amber-800'
                      }`}
                    >
                      +1
                    </motion.span>
                  )}
                </div>
                <div className="h-8 sm:h-9" />

                {/* 5 Addend Rows */}
                {addRows.map((digits, rIdx) => (
                  <React.Fragment key={rIdx}>
                    <div className="h-9 sm:h-10 flex items-center justify-center text-2xl sm:text-3xl font-extrabold text-blue-600">
                      {rIdx === addRows.length - 1 ? '+' : ''}
                    </div>
                    {digits.map((d, ci) => {
                      const activeCol =
                        (subStep === 2 && ci === 3) ||
                        (subStep === 3 && ci === 2) ||
                        (subStep === 4 && ci === 1) ||
                        (subStep === 5 && ci === 0);
                      return (
                        <div
                          key={`${rIdx}-${ci}`}
                          className={`h-9 sm:h-10 flex items-center justify-center rounded-lg transition-colors ${
                            activeCol ? 'bg-amber-50' : ''
                          }`}
                        >
                          {d !== null && (
                            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                              {d}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}

                {/* Divider */}
                <div className="col-span-5 h-[3px] bg-slate-800 rounded-full my-1" />

                {/* Result Row: [? or 4] [0] [2] [1] */}
                <div className="h-12 sm:h-14" />
                <div className="h-12 sm:h-14 flex items-center justify-center">
                  {verified ? (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-3xl sm:text-4xl font-extrabold text-emerald-700"
                    >
                      4
                    </motion.span>
                  ) : askThousands ? (
                    <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border-2 border-dashed border-purple-400 bg-purple-50 text-purple-700 text-2xl font-extrabold flex items-center justify-center">
                      ?
                    </span>
                  ) : null}
                </div>
                <div className="h-12 sm:h-14 flex items-center justify-center">
                  {solvedHundreds && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-4xl font-extrabold text-emerald-700"
                    >
                      0
                    </motion.span>
                  )}
                </div>
                <div className="h-12 sm:h-14 flex items-center justify-center">
                  {solvedTens && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-4xl font-extrabold text-emerald-700"
                    >
                      2
                    </motion.span>
                  )}
                </div>
                <div className="h-12 sm:h-14 flex items-center justify-center">
                  {solvedOnes && (
                    <motion.span
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl sm:text-4xl font-extrabold text-emerald-700"
                    >
                      1
                    </motion.span>
                  )}
                </div>
              </div>

              <div className="h-11 flex items-center justify-center mt-1.5">
                {verified ? (
                  <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums">
                    = 4,021 L
                  </div>
                ) : (
                  hint && (
                    <div className={`text-base sm:text-xl font-bold tabular-nums ${hint.tone}`}>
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
