import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export const TOTAL_P14_STEPS = 4; // 0..3

export interface BreakdownPart {
  label: string;
  expr: string;
}

export interface Page14VisualProps {
  stepId: string;
  subStep: number; // 0..3
  onSubStepChange: (nextStep: number) => void;
  topBaseVal: number;
  topUnit: string;
  botBaseVal: number;
  botPrefix: string;
  botSuffix: string;
  mult: number;
  targetMult: number;
  multChoices: number[];
  onSelectMult: (m: number) => void;
  breakdownTitle: string;
  breakdownParts: BreakdownPart[];
  breakdownCombineExpr: string;
  selectedLabel: string | null;
  verified: boolean;
  isWrong: boolean;
}

/** High-detail 4-Person Rice Meal + 500 g Rice Sack SVG */
const MealRiceGroupArt: React.FC<{ idx: number }> = ({ idx }) => (
  <svg viewBox="0 0 210 176" className="w-40 h-34 sm:w-48 sm:h-40" aria-label="4 people sharing 500 g rice">
    <defs>
      <linearGradient id={`rice-sack-${idx}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FEF9E7" />
        <stop offset="60%" stopColor="#FDE68A" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
      <linearGradient id={`bowl-${idx}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <ellipse cx="105" cy="164" rx="88" ry="8" fill="#94A3B8" opacity="0.3" />

    {/* Rice Sack on the Left */}
    <path d="M32 28 Q50 16 68 28 L61 46 L39 46 Z" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
    <rect x="36" y="42" width="28" height="7" rx="3.5" fill="#92400E" />
    <path
      d="M36 49 L64 49 Q86 68 88 116 Q88 150 70 152 L30 152 Q12 150 12 116 Q14 68 36 49 Z"
      fill={`url(#rice-sack-${idx})`}
      stroke="#92400E"
      strokeWidth="2.8"
    />
    <circle cx="50" cy="100" r="17" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.2" />
    <path d="M38 102 Q50 116 62 102 Z" fill="#2563EB" />
    <ellipse cx="50" cy="101" rx="11" ry="4.5" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.2" />

    {/* 4 Steaming Rice Bowls (2x2 Table Arrangement) */}
    {[
      { cx: 126, cy: 64 },
      { cx: 176, cy: 64 },
      { cx: 126, cy: 132 },
      { cx: 176, cy: 132 },
    ].map((b, i) => (
      <g key={i}>
        <ellipse cx={b.cx} cy={b.cy + 22} rx="18" ry="4" fill="#CBD5E1" opacity="0.5" />
        <path
          d={`M${b.cx - 4} ${b.cy - 18} Q${b.cx - 8} ${b.cy - 24} ${b.cx - 3} ${b.cy - 30}`}
          stroke="#94A3B8"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M${b.cx + 5} ${b.cy - 16} Q${b.cx + 9} ${b.cy - 22} ${b.cx + 4} ${b.cy - 28}`}
          stroke="#94A3B8"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M${b.cx - 17} ${b.cy} Q${b.cx} ${b.cy - 18} ${b.cx + 17} ${b.cy} Z`}
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1.6"
        />
        <path
          d={`M${b.cx - 19} ${b.cy} Q${b.cx} ${b.cy + 24} ${b.cx + 19} ${b.cy} Z`}
          fill={`url(#bowl-${idx})`}
          stroke="#1E3A8A"
          strokeWidth="2"
        />
        <ellipse cx={b.cx} cy={b.cy} rx="19" ry="3.2" fill="#93C5FD" opacity="0.45" />
      </g>
    ))}
  </svg>
);

/** High-detail Wooden Crate of Glossy Red Tomatoes (5 kg) */
const TomatoCrateArt: React.FC<{ idx: number }> = ({ idx }) => (
  <svg viewBox="0 0 210 176" className="w-40 h-34 sm:w-48 sm:h-40" aria-label="5 kg crate of tomatoes">
    <defs>
      <radialGradient id={`tom-${idx}`} cx="35%" cy="30%" r="65%">
        <stop offset="0%" stopColor="#FCA5A5" />
        <stop offset="45%" stopColor="#EF4444" />
        <stop offset="100%" stopColor="#991B1B" />
      </radialGradient>
      <linearGradient id={`wood-${idx}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
    </defs>
    <ellipse cx="105" cy="162" rx="84" ry="8" fill="#94A3B8" opacity="0.35" />

    {[
      { cx: 60, cy: 62, r: 20 },
      { cx: 92, cy: 50, r: 21 },
      { cx: 126, cy: 52, r: 21 },
      { cx: 154, cy: 64, r: 19 },
      { cx: 46, cy: 84, r: 19 },
      { cx: 78, cy: 78, r: 21 },
      { cx: 112, cy: 76, r: 21 },
      { cx: 144, cy: 80, r: 20 },
      { cx: 166, cy: 86, r: 17 },
    ].map((t, i) => (
      <g key={i}>
        <circle cx={t.cx} cy={t.cy} r={t.r} fill={`url(#tom-${idx})`} stroke="#7F1D1D" strokeWidth="1.8" />
        <ellipse cx={t.cx - t.r * 0.3} cy={t.cy - t.r * 0.3} rx={t.r * 0.22} ry={t.r * 0.14} fill="#FFFFFF" opacity="0.5" />
        <path
          d={`M${t.cx - 6} ${t.cy - t.r + 3} L${t.cx} ${t.cy - t.r + 8} L${t.cx + 6} ${t.cy - t.r + 3} M${t.cx} ${t.cy - t.r + 8} L${t.cx} ${t.cy - t.r - 2}`}
          stroke="#15803D"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    ))}

    <rect x="26" y="84" width="158" height="70" rx="6" fill={`url(#wood-${idx})`} stroke="#78350F" strokeWidth="2.8" />
    <line x1="26" y1="107" x2="184" y2="107" stroke="#92400E" strokeWidth="2.5" />
    <line x1="26" y1="130" x2="184" y2="130" stroke="#92400E" strokeWidth="2.5" />
    <rect x="30" y="84" width="14" height="70" fill="#B45309" stroke="#78350F" strokeWidth="2" />
    <rect x="166" y="84" width="14" height="70" fill="#B45309" stroke="#78350F" strokeWidth="2" />
  </svg>
);

/** Unified, Large, Detailed Nitesh's Wooden 2-Wheel Pushcart SVG (for 4a, 4b, 4c) */
const ScrapCartHeroArt: React.FC<{
  stepId: string;
  mult: number;
  topBaseVal: number;
  topUnit: string;
}> = ({ stepId, mult, topBaseVal, topUnit }) => {
  const isNewspaper = stepId === '4a';
  const isIron = stepId === '4b';
  const totalKg = topBaseVal * mult;

  const tenBales = isNewspaper ? Math.floor(mult / 10) : 0;
  const oneBales = isNewspaper ? mult % 10 : 0;

  return (
    <div className="flex flex-col items-center w-full">
      <svg
        viewBox="0 0 420 245"
        className="w-full max-w-[380px] h-auto"
        aria-label={`Nitesh's scrap cart holding ${totalKg} ${topUnit}`}
      >
        <defs>
          <linearGradient id="cart-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="steel-bar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        <ellipse cx="220" cy="230" rx="165" ry="10" fill="#94A3B8" opacity="0.32" />

        {isNewspaper && (
          <g>
            {tenBales > 0 && (
              <g>
                <rect x="116" y="72" width="128" height="84" rx="6" fill="#F1F5F9" stroke="#475569" strokeWidth="2.8" />
                {[88, 104, 120, 136].map((y) => (
                  <line key={y} x1="118" y1={y} x2="242" y2={y} stroke="#94A3B8" strokeWidth="2" />
                ))}
                <line x1="154" y1="70" x2="154" y2="158" stroke="#D97706" strokeWidth="4" />
                <line x1="206" y1="70" x2="206" y2="158" stroke="#D97706" strokeWidth="4" />
                <rect x="158" y="96" width="44" height="24" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
                <text x="180" y="113" textAnchor="middle" className="fill-amber-950 font-bold" style={{ fontSize: '14px' }}>
                  10 kg
                </text>
              </g>
            )}

            {Array.from({ length: Math.min(oneBales, 9) }).map((_, idx) => {
              const startX = tenBales > 0 ? 254 : 122;
              const col = idx % 3;
              const row = Math.floor(idx / 3);
              const bx = startX + col * 36;
              const by = 132 - row * 24;
              return (
                <g key={idx}>
                  <rect x={bx} y={by} width="32" height="22" rx="3" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
                  <line x1={bx + 2} y1={by + 7} x2={bx + 30} y2={by + 7} stroke="#CBD5E1" strokeWidth="2" />
                  <line x1={bx + 2} y1={by + 14} x2={bx + 30} y2={by + 14} stroke="#CBD5E1" strokeWidth="2" />
                  <line x1={bx + 16} y1={by} x2={bx + 16} y2={by + 22} stroke="#D97706" strokeWidth="2.4" />
                </g>
              );
            })}
          </g>
        )}

        {isIron && (
          <g>
            {Array.from({ length: Math.min(mult, 3) }).map((_, bundleIdx) => {
              const yShift = bundleIdx * 36;
              return (
                <g key={bundleIdx}>
                  <rect
                    x="118"
                    y={122 - yShift}
                    width="216"
                    height="18"
                    rx="4"
                    fill="url(#steel-bar)"
                    stroke="#0F172A"
                    strokeWidth="2.2"
                  />
                  <rect
                    x="128"
                    y={104 - yShift}
                    width="196"
                    height="18"
                    rx="4"
                    fill="url(#steel-bar)"
                    stroke="#0F172A"
                    strokeWidth="2.2"
                  />
                  <circle cx="130" cy={131 - yShift} r="4" fill="#94A3B8" />
                  <circle cx="140" cy={113 - yShift} r="4" fill="#94A3B8" />
                </g>
              );
            })}
          </g>
        )}

        {!isNewspaper && !isIron && (
          <g>
            {Array.from({ length: Math.min(mult, 3) }).map((_, sIdx) => {
              const sx = 114 + sIdx * 82;
              return (
                <g key={sIdx}>
                  <rect
                    x={sx}
                    y="66"
                    width="74"
                    height="90"
                    rx="16"
                    fill="#E0F2FE"
                    stroke="#0284C7"
                    strokeWidth="2.6"
                  />
                  {[sx + 16, sx + 37, sx + 58].map((bx, bIdx) => (
                    <g key={bIdx}>
                      <rect x={bx - 4} y="78" width="8" height="7" rx="1.5" fill="#2563EB" />
                      <rect x={bx - 8} y="85" width="16" height="54" rx="5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
                    </g>
                  ))}
                </g>
              );
            })}
          </g>
        )}

        <path d="M28 118 L86 158" stroke="#78350F" strokeWidth="9" strokeLinecap="round" />
        <circle cx="28" cy="118" r="8" fill="#1E293B" />

        <rect x="86" y="140" width="286" height="28" rx="6" fill="url(#cart-wood)" stroke="#78350F" strokeWidth="3" />
        <line x1="158" y1="140" x2="158" y2="168" stroke="#78350F" strokeWidth="2.5" />
        <line x1="230" y1="140" x2="230" y2="168" stroke="#78350F" strokeWidth="2.5" />
        <line x1="302" y1="140" x2="302" y2="168" stroke="#78350F" strokeWidth="2.5" />
        <line x1="102" y1="168" x2="94" y2="218" stroke="#475569" strokeWidth="7" strokeLinecap="round" />

        {[178, 304].map((wx, wi) => (
          <g key={wi}>
            <circle cx={wx} cy="196" r="32" fill="#F8FAFC" stroke="#1E293B" strokeWidth="7" />
            <circle cx={wx} cy="196" r="24" fill="none" stroke="#92400E" strokeWidth="2.5" />
            {[0, 45, 90, 135].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const dx = Math.cos(rad) * 24;
              const dy = Math.sin(rad) * 24;
              return (
                <line
                  key={deg}
                  x1={wx - dx}
                  y1={196 - dy}
                  x2={wx + dx}
                  y2={196 + dy}
                  stroke="#64748B"
                  strokeWidth="2.5"
                />
              );
            })}
            <circle cx={wx} cy="196" r="7" fill="#D97706" stroke="#1E293B" strokeWidth="2.2" />
          </g>
        ))}
      </svg>

      <div className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums -mt-1">
        Nitesh&apos;s Cart:{' '}
        <span className="text-amber-700">
          {totalKg} {topUnit}
        </span>{' '}
        {isNewspaper ? 'newspaper' : isIron ? 'iron' : 'plastic'}
      </div>
    </div>
  );
};

export const DoubleLineVisualStage: React.FC<Page14VisualProps> = ({
  stepId,
  subStep,
  onSubStepChange,
  topBaseVal,
  topUnit,
  botBaseVal,
  botPrefix,
  botSuffix,
  mult,
  targetMult,
  multChoices,
  onSelectMult,
  breakdownTitle,
  breakdownParts,
  breakdownCombineExpr,
  selectedLabel,
  verified,
  isWrong,
}) => {
  const isScrap = stepId === '4a' || stepId === '4b' || stepId === '4c';
  const activeMult = subStep === 0 ? 1 : mult;
  const scaledTop = topBaseVal * activeMult;
  const targetTop = topBaseVal * targetMult;
  const isTargetReached = activeMult === targetMult;

  return (
    <div className="w-full flex flex-col items-center gap-3 select-none">
      <div className="w-full grid grid-cols-1 lg:grid-cols-[1.12fr_1fr] items-center gap-5 lg:gap-8">
        {/* LEFT SIDE: VISUAL HERO */}
        <div className="flex flex-col items-center justify-center">
          {isScrap ? (
            <ScrapCartHeroArt
              stepId={stepId}
              mult={activeMult}
              topBaseVal={topBaseVal}
              topUnit={topUnit}
            />
          ) : (
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center gap-2.5 flex-wrap">
                {Array.from({ length: Math.min(activeMult, 3) }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex flex-col items-center"
                  >
                    {stepId === 'q2' ? <MealRiceGroupArt idx={i} /> : <TomatoCrateArt idx={i} />}
                  </motion.div>
                ))}
              </div>
              <div className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums">
                {scaledTop} {topUnit} shown ({activeMult} × {topBaseVal} {topUnit})
              </div>
            </div>
          )}
        </div>

        {/* RIGHT SIDE: STEP-BY-STEP DOUBLE NUMBER LINE & MULTIPLY BREAKDOWN */}
        <div className="flex flex-col gap-3.5 lg:border-l lg:border-slate-200 lg:pl-7">
          {/* Top Number Line: Quantity */}
          <div className="flex flex-col gap-1">
            <span className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider">
              {stepId === 'q2' ? 'Top Line · People' : 'Top Line · Weight'}
            </span>
            <div className="flex items-center justify-between gap-3 pb-1.5 border-b-2 border-slate-300">
              <span className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                {topBaseVal} {topUnit}
              </span>
              {subStep >= 1 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 text-blue-700 font-bold text-base sm:text-lg tabular-nums"
                >
                  <span className="px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200">
                    ×{activeMult}
                  </span>
                  <ArrowRight size={18} />
                </motion.div>
              ) : (
                <span className="text-sm font-medium text-slate-400">base pair</span>
              )}
              <span
                className={`text-xl sm:text-2xl font-bold tabular-nums whitespace-nowrap ${
                  subStep === 0
                    ? 'text-slate-400'
                    : isTargetReached
                    ? 'text-emerald-700'
                    : 'text-blue-700'
                }`}
              >
                {subStep === 0 ? `${targetTop} ${topUnit}` : `${scaledTop} ${topUnit}`}
              </span>
            </div>
          </div>

          {/* Bottom Number Line: Cost / Amount */}
          <div className="flex flex-col gap-1">
            <span className="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider">
              {stepId === 'q2' ? 'Bottom Line · Rice' : 'Bottom Line · Cost'}
            </span>
            <div className="flex items-center justify-between gap-3 pb-1.5 border-b-2 border-blue-500">
              <span className="text-xl sm:text-2xl font-bold text-blue-800 tabular-nums whitespace-nowrap">
                {botPrefix}
                {botBaseVal}
                {botSuffix}
              </span>
              {subStep >= 2 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 text-amber-700 font-bold text-base sm:text-lg tabular-nums"
                >
                  <span className="px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-300">
                    ×{targetMult}
                  </span>
                  <ArrowRight size={18} />
                </motion.div>
              ) : (
                <span className="text-sm font-medium text-slate-400">
                  {subStep === 1 ? 'scale same ×' : 'given'}
                </span>
              )}
              <span
                className={`text-2xl sm:text-3xl font-bold tabular-nums whitespace-nowrap ${
                  verified
                    ? 'text-emerald-700'
                    : isWrong
                    ? 'text-rose-700'
                    : 'text-slate-900'
                }`}
              >
                {selectedLabel ?? `${botPrefix}?${botSuffix}`}
              </span>
            </div>
          </div>

          {/* Interactive Step / Jump Preview on Step 1 */}
          {subStep === 1 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-2 pt-1"
              data-no-tap="true"
            >
              <div className="text-sm sm:text-base font-medium text-slate-700">
                Try jumps to see how <strong className="text-slate-900">{topBaseVal} {topUnit}</strong> scales to{' '}
                <strong className="text-emerald-700">{targetTop} {topUnit}</strong>:
              </div>
              <div className="flex items-center flex-wrap gap-2">
                {multChoices.map((m) => {
                  const active = activeMult === m;
                  const isTarget = m === targetMult;
                  return (
                    <button
                      key={m}
                      type="button"
                      disabled={verified}
                      onClick={() => onSelectMult(m)}
                      className={`px-3 py-1.5 rounded-xl border-2 text-sm sm:text-base font-bold tabular-nums cursor-pointer transition-colors ${
                        active && isTarget
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : active
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      ×{m}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Step 2 & Step 3: Clean Split / Multiplication Breakdown */}
          <AnimatePresence mode="wait">
            {subStep >= 2 && (
              <motion.div
                key={`${stepId}-bd-${subStep >= 3 ? 'ask' : 'calc'}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-2 pt-1 tabular-nums"
              >
                <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-600">
                  {breakdownTitle}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {breakdownParts.map((part, pIdx) => (
                    <React.Fragment key={part.label}>
                      <div className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 flex flex-col">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                          {part.label}
                        </span>
                        <span className="text-lg sm:text-xl font-extrabold text-slate-900">
                          {part.expr}
                        </span>
                      </div>
                      {pIdx < breakdownParts.length - 1 && (
                        <span className="text-xl font-extrabold text-slate-400">+</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
                <div className="text-base sm:text-lg font-bold text-slate-800">
                  {breakdownCombineExpr}{' '}
                  <span className={verified ? 'text-emerald-700' : 'text-blue-700'}>
                    {verified ? selectedLabel : '?'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Step Dots */}
      <div className="flex items-center justify-center gap-2 pt-1" data-no-tap="true">
        {Array.from({ length: TOTAL_P14_STEPS }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Step ${idx + 1}`}
            onClick={() => onSubStepChange(idx)}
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
    </div>
  );
};
