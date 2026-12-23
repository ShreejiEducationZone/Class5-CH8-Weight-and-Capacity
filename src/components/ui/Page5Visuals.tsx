import React, { useId } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, ArrowDown, CheckCircle2, Equal } from 'lucide-react';

export type SackCompareStatus = 'idle' | 'exact' | 'heavy' | 'light';

interface SackCompareGameProps {
  givenTitle?: string;
  givenLabel: string;
  targetTitle?: string;
  targetPlaceholder: string; // e.g. '? g' or '? kg ? g'
  selectedLabel: string | null;
  status: SackCompareStatus;
  /** Ratio of chosen grams to expected grams (1 = exact, >1 = too heavy, <1 = too light) */
  fillRatio?: number;
}

const SACK_BASE_Y = 250;
const SACK_TARGET_HEIGHT = 178; // full plump height

/** High-detail, 3D-shaded graphical grain sack (bori) comparison game */
export const SackCompareGame: React.FC<SackCompareGameProps> = ({
  givenTitle = 'Given Sack',
  givenLabel,
  targetTitle = 'Your Sack',
  targetPlaceholder,
  selectedLabel,
  status,
  fillRatio = 1,
}) => {
  const uid = useId().replace(/:/g, '');
  const burlapLeftGrad = `burlap-left-${uid}`;
  const burlapRightGrad = `burlap-right-${uid}`;
  const tieLeftGrad = `tie-left-${uid}`;
  const tieRightGrad = `tie-right-${uid}`;

  const isExact = status === 'exact';
  const isHeavy = status === 'heavy';
  const isLight = status === 'light';
  const isIdle = status === 'idle';

  // Visual scale for right sack belly height/width so "Too Light" visibly sags & "Too Heavy" bulges
  const lightScaleY = isLight ? Math.max(0.48, Math.min(0.76, fillRatio * 0.9)) : 1;
  const heavyScale = isHeavy ? 1.07 : 1;

  const displayRight = selectedLabel ?? targetPlaceholder;

  return (
    <div className="w-full flex items-center justify-center gap-4 sm:gap-10 lg:gap-14 select-none">
      {/* LEFT BORI (GIVEN) */}
      <div className="flex flex-col items-center w-[220px] sm:w-[265px] lg:w-[290px]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm sm:text-base font-semibold text-slate-500">{givenTitle}</span>
          <span className="text-lg sm:text-xl font-bold text-blue-700 tabular-nums">
            {givenLabel}
          </span>
        </div>

        <svg
          viewBox="0 0 260 276"
          className="w-full h-[215px] sm:h-[250px] lg:h-[268px] overflow-visible"
          aria-label={`Given sack holding ${givenLabel}`}
        >
          <defs>
            <linearGradient id={burlapLeftGrad} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="48%" stopColor="#FDE68A" />
              <stop offset="85%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id={tieLeftGrad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Soft Ground Shadow */}
          <ellipse cx="130" cy="260" rx="88" ry="10" fill="#CBD5E1" opacity="0.72" />

          {/* Tied Flared Top */}
          <path
            d="M84 20 Q106 10 130 18 Q154 10 176 20 L158 64 L102 64 Z"
            fill={`url(#${tieLeftGrad})`}
            stroke="#78350F"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M106 20 L114 58 M130 18 L130 58 M154 20 L146 58"
            stroke="#78350F"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Twisted Rope Collar */}
          <rect
            x="92"
            y="57"
            width="76"
            height="14"
            rx="7"
            fill="#92400E"
            stroke="#451A03"
            strokeWidth="2.6"
          />
          <path
            d="M108 58 L114 70 M124 58 L130 70 M140 58 L146 70"
            stroke="#FDE68A"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.6"
          />

          {/* Main Plump Burlap Belly */}
          <path
            d="M92 71 L168 71 Q218 102 222 182 Q224 246 180 250 L80 250 Q36 246 38 182 Q42 102 92 71 Z"
            fill={`url(#${burlapLeftGrad})`}
            stroke="#92400E"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Warm Side Highlight & Fold Creases */}
          <path
            d="M54 114 Q48 168 56 226"
            stroke="#FFFBEB"
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity="0.7"
            fill="none"
          />
          <path
            d="M86 84 Q100 94 112 88 M174 84 Q160 94 148 88"
            stroke="#B45309"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.65"
          />

          {/* Side Stitches */}
          <path
            d="M44 166 Q43 200 49 230"
            stroke="#78350F"
            strokeWidth="2"
            strokeDasharray="4 5"
            fill="none"
            opacity="0.45"
          />
          <path
            d="M216 166 Q217 200 211 230"
            stroke="#78350F"
            strokeWidth="2"
            strokeDasharray="4 5"
            fill="none"
            opacity="0.45"
          />

          {/* Royal Blue Stitched Label Patch on Belly */}
          <rect
            x="48"
            y="132"
            width="164"
            height="68"
            rx="16"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth="3"
          />
          <rect
            x="53"
            y="137"
            width="154"
            height="58"
            rx="12"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="1.6"
            strokeDasharray="5 4"
            opacity="0.7"
          />

          {/* Bold High-Contrast Number Inside Bori */}
          <text
            x="130"
            y="177"
            textAnchor="middle"
            className="fill-white font-extrabold tabular-nums"
            style={{
              fontSize:
                givenLabel.length > 10
                  ? '21px'
                  : givenLabel.length > 8
                  ? '25px'
                  : givenLabel.length > 6
                  ? '30px'
                  : '38px',
            }}
          >
            {givenLabel}
          </text>

          {/* Top Height Reference Dashed Guide */}
          <line
            x1="168"
            y1="71"
            x2="264"
            y2="71"
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.55"
          />
        </svg>
      </div>

      {/* CENTER BRIDGE */}
      <div className="flex flex-col items-center justify-center shrink-0 w-24 sm:w-28 gap-1.5">
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center transition-colors ${
            isExact
              ? 'bg-emerald-50 border-emerald-500 text-emerald-600'
              : isHeavy || isLight
              ? 'bg-rose-50 border-rose-400 text-rose-600'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}
        >
          {isExact ? (
            <Equal size={28} strokeWidth={2.8} />
          ) : isHeavy ? (
            <AlertTriangle size={26} strokeWidth={2.5} />
          ) : isLight ? (
            <ArrowDown size={26} strokeWidth={2.5} />
          ) : (
            <span className="text-2xl font-bold">=</span>
          )}
        </div>
        <span
          className={`text-sm sm:text-base font-bold text-center leading-tight ${
            isExact
              ? 'text-emerald-700'
              : isHeavy || isLight
              ? 'text-rose-700'
              : 'text-slate-500'
          }`}
        >
          {isExact
            ? 'Exact Match!'
            : isHeavy
            ? 'Too Heavy!'
            : isLight
            ? 'Too Light!'
            : 'Match Weight'}
        </span>
      </div>

      {/* RIGHT BORI (YOUR ANSWER) */}
      <div className="flex flex-col items-center w-[220px] sm:w-[265px] lg:w-[290px]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm sm:text-base font-semibold text-slate-500">{targetTitle}</span>
          <span
            className={`text-lg sm:text-xl font-bold tabular-nums ${
              isExact
                ? 'text-emerald-700'
                : isHeavy || isLight
                ? 'text-rose-700'
                : 'text-blue-700'
            }`}
          >
            {displayRight}
          </span>
        </div>

        <motion.svg
          viewBox="0 0 260 276"
          className="w-full h-[215px] sm:h-[250px] lg:h-[268px] overflow-visible"
          animate={isHeavy ? { x: [0, -7, 7, -5, 5, -2, 2, 0] } : { x: 0 }}
          transition={isHeavy ? { duration: 0.36, ease: 'easeInOut' } : { duration: 0.15 }}
          aria-label={`Your sack showing ${displayRight}`}
        >
          <defs>
            <linearGradient id={burlapRightGrad} x1="0" y1="0" x2="1" y2="1">
              <stop
                offset="0%"
                stopColor={
                  isIdle
                    ? '#F8FAFC'
                    : isExact
                    ? '#ECFDF5'
                    : isHeavy || isLight
                    ? '#FFF1F2'
                    : '#FFFBEB'
                }
              />
              <stop
                offset="52%"
                stopColor={
                  isIdle
                    ? '#E2E8F0'
                    : isExact
                    ? '#A7F3D0'
                    : isHeavy || isLight
                    ? '#FECDD3'
                    : '#FDE68A'
                }
              />
              <stop
                offset="100%"
                stopColor={
                  isIdle
                    ? '#CBD5E1'
                    : isExact
                    ? '#10B981'
                    : isHeavy || isLight
                    ? '#FB7185'
                    : '#D97706'
                }
              />
            </linearGradient>
            <linearGradient id={tieRightGrad} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={
                  isIdle
                    ? '#E2E8F0'
                    : isExact
                    ? '#34D399'
                    : isHeavy || isLight
                    ? '#FDA4AF'
                    : '#F59E0B'
                }
              />
              <stop
                offset="100%"
                stopColor={
                  isIdle
                    ? '#94A3B8'
                    : isExact
                    ? '#059669'
                    : isHeavy || isLight
                    ? '#E11D48'
                    : '#B45309'
                }
              />
            </linearGradient>
          </defs>

          {/* Ground Shadow / Overload Spill Ring */}
          {isHeavy ? (
            <motion.ellipse
              cx="130"
              cy="260"
              rx="108"
              ry="12"
              fill="#FDA4AF"
              stroke="#E11D48"
              strokeWidth="1.6"
              initial={{ scaleX: 0.4, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.85 }}
              transition={{ duration: 0.3 }}
            />
          ) : (
            <ellipse cx="130" cy="260" rx="88" ry="10" fill="#CBD5E1" opacity="0.72" />
          )}

          {/* Reference Dashed Guide Line from Left Sack */}
          <line
            x1="-4"
            y1="71"
            x2="210"
            y2="71"
            stroke={isExact ? '#059669' : isLight ? '#E11D48' : '#0284C7'}
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.55"
          />

          {/* Scalable Sack Body Group anchored at bottom center (130, 250) */}
          <motion.g
            style={{ transformOrigin: '130px 250px' }}
            initial={false}
            animate={{
              scaleY: isLight ? lightScaleY : heavyScale,
              scaleX: isHeavy ? 1.08 : isLight ? 0.94 : 1,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            {/* Tied Flared Top */}
            <path
              d="M84 20 Q106 10 130 18 Q154 10 176 20 L158 64 L102 64 Z"
              fill={`url(#${tieRightGrad})`}
              stroke={
                isIdle
                  ? '#64748B'
                  : isExact
                  ? '#047857'
                  : isHeavy || isLight
                  ? '#BE123C'
                  : '#78350F'
              }
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M106 20 L114 58 M130 18 L130 58 M154 20 L146 58"
              stroke={
                isIdle ? '#64748B' : isExact ? '#065F46' : isHeavy || isLight ? '#9F1239' : '#78350F'
              }
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.65"
            />

            {/* Twisted Rope Collar */}
            <rect
              x="92"
              y="57"
              width="76"
              height="14"
              rx="7"
              fill={
                isIdle ? '#64748B' : isExact ? '#047857' : isHeavy || isLight ? '#9F1239' : '#92400E'
              }
              stroke="#1E293B"
              strokeWidth="2.4"
            />

            {/* Main Burlap Sack Belly */}
            <path
              d="M92 71 L168 71 Q218 102 222 182 Q224 246 180 250 L80 250 Q36 246 38 182 Q42 102 92 71 Z"
              fill={`url(#${burlapRightGrad})`}
              stroke={
                isIdle
                  ? '#64748B'
                  : isExact
                  ? '#059669'
                  : isHeavy || isLight
                  ? '#BE123C'
                  : '#92400E'
              }
              strokeWidth="3.5"
              strokeDasharray={isIdle ? '8 6' : undefined}
              strokeLinejoin="round"
            />

            {/* Highlight Stroke */}
            <path
              d="M54 114 Q48 168 56 226"
              stroke="#FFFFFF"
              strokeWidth="5.5"
              strokeLinecap="round"
              opacity={isIdle ? 0.45 : 0.7}
              fill="none"
            />

            {/* Overload Seam Splits when Too Heavy */}
            {isHeavy && (
              <g>
                <path
                  d="M196 112 L212 122 L202 134 L218 144"
                  fill="none"
                  stroke="#9F1239"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M64 114 L48 124 L58 136 L42 146"
                  fill="none"
                  stroke="#9F1239"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="28" cy="180" r="4" fill="#E11D48" />
                <circle cx="234" cy="176" r="4" fill="#E11D48" />
                <circle cx="22" cy="210" r="3" fill="#FB7185" />
                <circle cx="238" cy="206" r="3" fill="#FB7185" />
              </g>
            )}

            {/* Stitched Label Patch */}
            <rect
              x="48"
              y="132"
              width="164"
              height="68"
              rx="16"
              fill={
                isIdle
                  ? '#FFFFFF'
                  : isExact
                  ? '#059669'
                  : isHeavy || isLight
                  ? '#E11D48'
                  : '#1D4ED8'
              }
              stroke={
                isIdle
                  ? '#94A3B8'
                  : isExact
                  ? '#065F46'
                  : isHeavy || isLight
                  ? '#9F1239'
                  : '#1E3A8A'
              }
              strokeWidth="3"
            />
            <rect
              x="53"
              y="137"
              width="154"
              height="58"
              rx="12"
              fill="none"
              stroke={isIdle ? '#CBD5E1' : '#FFFFFF'}
              strokeWidth="1.6"
              strokeDasharray="5 4"
              opacity="0.7"
            />

            {/* Big Readable Label Inside Right Bori */}
            <text
              x="130"
              y="177"
              textAnchor="middle"
              className={`font-extrabold tabular-nums ${
                isIdle ? 'fill-blue-700' : 'fill-white'
              }`}
              style={{
                fontSize:
                  displayRight.length > 10
                    ? '21px'
                    : displayRight.length > 8
                    ? '25px'
                    : displayRight.length > 6
                    ? '30px'
                    : '38px',
              }}
            >
              {displayRight}
            </text>
          </motion.g>

          {/* Shortfall Gap Indicator when Too Light */}
          {isLight && (
            <g>
              <line
                x1="210"
                y1="74"
                x2="210"
                y2={SACK_BASE_Y - Math.round(SACK_TARGET_HEIGHT * lightScaleY)}
                stroke="#E11D48"
                strokeWidth="2.8"
              />
              <polygon points="210,70 204,80 216,80" fill="#E11D48" />
            </g>
          )}

          {/* Checkmark Seal when Exact */}
          {isExact && (
            <motion.g
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <circle cx="192" cy="96" r="17" fill="#059669" stroke="#FFFFFF" strokeWidth="3" />
              <path
                d="M184 96 L190 102 L200 90"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          )}
        </motion.svg>
      </div>
    </div>
  );
};

/* ============================================================================
 * Clean Compact Double Number Line Strip (for Stage 1 context above the sacks)
 * ============================================================================ */

export interface SimpleLineNode {
  id: string;
  topValue: string;
  botValue: string;
  askSide: 'top' | 'bot' | 'both';
}

export const SimpleDoubleLineStrip: React.FC<{
  nodes: SimpleLineNode[];
  activeIdx: number;
  filledMap: Record<string, { top: string; bot: string }>;
}> = ({ nodes, activeIdx, filledMap }) => (
  <div className="w-full max-w-4xl mx-auto px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 select-none">
    <div className="grid grid-cols-9 items-center text-center">
      {/* 1 kg = 1,000 g anchor */}
      <div className="flex flex-col items-center">
        <span className="text-xs font-bold text-slate-800 tabular-nums whitespace-nowrap">
          1 kg
        </span>
        <div className="w-full flex items-center justify-center relative h-3 my-0.5">
          <div className="w-full h-0.5 bg-slate-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-slate-800 z-10" />
        </div>
        <span className="text-xs font-bold text-blue-700 tabular-nums whitespace-nowrap">
          1,000 g
        </span>
      </div>

      {nodes.map((m, idx) => {
        const isCurrent = idx === activeIdx;
        const done = filledMap[m.id];
        const top = done?.top ?? (m.askSide === 'bot' ? m.topValue : isCurrent ? '?' : '·');
        const bot = done?.bot ?? (m.askSide === 'top' ? m.botValue : isCurrent ? '?' : '·');

        return (
          <div key={m.id} className="flex flex-col items-center">
            <span
              className={`text-xs font-bold tabular-nums whitespace-nowrap px-1 rounded ${
                done
                  ? 'text-emerald-700'
                  : isCurrent
                  ? 'text-blue-800 bg-blue-100'
                  : 'text-slate-400'
              }`}
            >
              {top}
            </span>
            <div className="w-full flex items-center justify-center relative h-3 my-0.5">
              <div className="w-full h-0.5 bg-slate-300" />
              <div
                className={`w-2.5 h-2.5 rounded-full z-10 ${
                  done
                    ? 'bg-emerald-600'
                    : isCurrent
                    ? 'bg-blue-600 ring-4 ring-blue-200'
                    : 'bg-slate-300'
                }`}
              />
            </div>
            <span
              className={`text-xs font-bold tabular-nums whitespace-nowrap px-1 rounded ${
                done
                  ? 'text-emerald-700'
                  : isCurrent
                  ? 'text-blue-800 bg-blue-100'
                  : 'text-slate-400'
              }`}
            >
              {bot}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);

export { CheckCircle2 };
