import React, { useId } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, ArrowDown, Equal } from 'lucide-react';

export type MgCompareStatus = 'idle' | 'exact' | 'heavy' | 'light';

/* ============================================================================
 * 1. Ant Lab: 1 g Sugar Cube vs Ant Colony Jar (Side-by-Side)
 * ============================================================================ */

interface AntBalanceCompareGameProps {
  selectedAnts: number | null;
  status: MgCompareStatus;
}

export const AntBalanceCompareGame: React.FC<AntBalanceCompareGameProps> = ({
  selectedAnts,
  status,
}) => {
  const uid = useId().replace(/:/g, '');
  const isExact = status === 'exact';
  const isLight = status === 'light';
  const isIdle = status === 'idle';

  // Visual ant count dots rendered inside right jar (capped cleanly for crispness)
  const visualAntCount =
    selectedAnts === 1000
      ? 24
      : selectedAnts === 500
      ? 12
      : selectedAnts === 100
      ? 5
      : selectedAnts === 10
      ? 2
      : 0;

  const fillHeight =
    selectedAnts === 1000
      ? 148
      : selectedAnts === 500
      ? 78
      : selectedAnts === 100
      ? 34
      : selectedAnts === 10
      ? 16
      : 0;

  const rightLabel = selectedAnts ? `${selectedAnts.toLocaleString()} ants` : '? ants';
  const rightSub = selectedAnts ? `${selectedAnts.toLocaleString()} mg` : '? mg';

  return (
    <div className="w-full flex items-center justify-center gap-4 sm:gap-10 lg:gap-14 select-none">
      {/* LEFT: 1 GRAM SUGAR CUBE PACK */}
      <div className="flex flex-col items-center w-[220px] sm:w-[265px] lg:w-[285px]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm sm:text-base font-semibold text-slate-500">Target Weight</span>
          <span className="text-lg sm:text-xl font-bold text-blue-700 tabular-nums">1 g</span>
        </div>

        <svg
          viewBox="0 0 260 270"
          className="w-full h-[210px] sm:h-[245px] lg:h-[262px] overflow-visible"
          aria-label="1 gram sugar sachet"
        >
          <defs>
            <linearGradient id={`sugar-l-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#7DD3FC" />
            </linearGradient>
          </defs>

          <ellipse cx="130" cy="254" rx="84" ry="9" fill="#CBD5E1" opacity="0.7" />

          {/* Foil / Paper Sachet */}
          <path
            d="M52 24 L208 24 L216 232 Q216 246 198 246 L62 246 Q44 246 44 232 Z"
            fill={`url(#sugar-l-${uid})`}
            stroke="#0284C7"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          {/* Crimped Top Seal */}
          <rect
            x="52"
            y="24"
            width="156"
            height="22"
            rx="4"
            fill="#0284C7"
            stroke="#0369A1"
            strokeWidth="2.5"
          />
          <line x1="66" y1="54" x2="62" y2="234" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />

          {/* Sugar Cubes Icon */}
          <rect x="92" y="64" width="30" height="30" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
          <rect x="128" y="70" width="30" height="30" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
          <rect x="110" y="54" width="30" height="30" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />

          {/* Label Plate */}
          <rect
            x="56"
            y="124"
            width="148"
            height="72"
            rx="16"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth="3"
          />
          <text
            x="130"
            y="170"
            textAnchor="middle"
            className="fill-white font-extrabold tabular-nums"
            style={{ fontSize: '42px' }}
          >
            1 g
          </text>

          {/* Reference Dashed Line */}
          <line
            x1="208"
            y1="88"
            x2="264"
            y2="88"
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.6"
          />
        </svg>
      </div>

      {/* CENTER BRIDGE */}
      <div className="flex flex-col items-center justify-center shrink-0 w-24 sm:w-28 gap-1.5">
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center transition-colors ${
            isExact
              ? 'bg-emerald-50 border-emerald-500 text-emerald-600'
              : isLight
              ? 'bg-rose-50 border-rose-400 text-rose-600'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}
        >
          {isExact ? (
            <Equal size={28} strokeWidth={2.8} />
          ) : isLight ? (
            <ArrowDown size={26} strokeWidth={2.5} />
          ) : (
            <span className="text-2xl font-bold">=</span>
          )}
        </div>
        <span
          className={`text-sm sm:text-base font-bold text-center leading-tight ${
            isExact ? 'text-emerald-700' : isLight ? 'text-rose-700' : 'text-slate-500'
          }`}
        >
          {isExact ? 'Balanced!' : isLight ? 'Too Light!' : 'Balance 1 g'}
        </span>
      </div>

      {/* RIGHT: ANT COLONY JAR */}
      <div className="flex flex-col items-center w-[220px] sm:w-[265px] lg:w-[285px]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm sm:text-base font-semibold text-slate-500">Ant Jar</span>
          <span
            className={`text-lg sm:text-xl font-bold tabular-nums ${
              isExact ? 'text-emerald-700' : isLight ? 'text-rose-700' : 'text-blue-700'
            }`}
          >
            {rightSub}
          </span>
        </div>

        <svg
          viewBox="0 0 260 270"
          className="w-full h-[210px] sm:h-[245px] lg:h-[262px] overflow-visible"
          aria-label={`Ant jar showing ${rightLabel}`}
        >
          <defs>
            <clipPath id={`jar-clip-${uid}`}>
              <rect x="52" y="54" width="156" height="186" rx="22" />
            </clipPath>
          </defs>

          <ellipse cx="130" cy="254" rx="84" ry="9" fill="#CBD5E1" opacity="0.7" />

          {/* Reference Dashed Line */}
          <line
            x1="-4"
            y1="88"
            x2="206"
            y2="88"
            stroke={isExact ? '#059669' : isLight ? '#E11D48' : '#0284C7'}
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.6"
          />

          {/* Glass Jar Lid */}
          <rect
            x="76"
            y="24"
            width="108"
            height="24"
            rx="8"
            fill={isExact ? '#059669' : isLight ? '#E11D48' : '#475569'}
            stroke="#1E293B"
            strokeWidth="2.6"
          />

          {/* Glass Jar Body */}
          <rect
            x="48"
            y="48"
            width="164"
            height="198"
            rx="26"
            fill={isExact ? '#ECFDF5' : isLight ? '#FFF1F2' : '#F8FAFC'}
            stroke={isExact ? '#059669' : isLight ? '#E11D48' : '#475569'}
            strokeWidth="3.4"
          />

          {/* Animated Ant Colony Fill Inside Jar */}
          <g clipPath={`url(#jar-clip-${uid})`}>
            <motion.rect
              x="50"
              width="160"
              fill={isExact ? '#D1FAE5' : '#FEF3C7'}
              initial={false}
              animate={{
                y: 240 - fillHeight,
                height: fillHeight,
              }}
              transition={{ duration: 0.35 }}
            />
            {Array.from({ length: visualAntCount }).map((_, idx) => {
              const col = idx % 6;
              const row = Math.floor(idx / 6);
              const ax = 68 + col * 24 + (row % 2) * 5;
              const ay = 228 - row * 28;
              return (
                <g key={idx} transform={`translate(${ax}, ${ay})`}>
                  <ellipse cx="-5" cy="0" rx="4" ry="2.8" fill="#78350F" />
                  <circle cx="0" cy="0" r="2.6" fill="#92400E" />
                  <circle cx="5" cy="-1" r="2.3" fill="#78350F" />
                </g>
              );
            })}
          </g>

          {/* Center Label Plate */}
          <rect
            x="56"
            y="124"
            width="148"
            height="72"
            rx="16"
            fill={isIdle ? '#FFFFFF' : isExact ? '#059669' : '#E11D48'}
            stroke={isIdle ? '#94A3B8' : isExact ? '#065F46' : '#9F1239'}
            strokeWidth="3"
          />
          <text
            x="130"
            y="168"
            textAnchor="middle"
            className={`font-extrabold tabular-nums ${isIdle ? 'fill-blue-700' : 'fill-white'}`}
            style={{ fontSize: rightLabel.length > 8 ? '24px' : '30px' }}
          >
            {rightLabel}
          </text>

          {/* Exact Match Check */}
          {isExact && (
            <motion.g initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <circle cx="192" cy="76" r="16" fill="#059669" stroke="#FFFFFF" strokeWidth="3" />
              <path
                d="M185 76 L190 81 L199 71"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          )}
        </svg>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Crisp Graphical Pouch / Sachet Comparator (for Line & Goldsmith Stages)
 * ============================================================================ */

interface PacketCompareGameProps {
  givenTitle?: string;
  givenLabel: string;
  targetTitle?: string;
  targetPlaceholder: string;
  selectedLabel: string | null;
  status: MgCompareStatus;
  fillRatio?: number;
  theme?: 'sachet' | 'gold';
}

export const PacketCompareGame: React.FC<PacketCompareGameProps> = ({
  givenTitle = 'Given Pack',
  givenLabel,
  targetTitle = 'Your Pack',
  targetPlaceholder,
  selectedLabel,
  status,
  fillRatio = 1,
  theme = 'sachet',
}) => {
  const uid = useId().replace(/:/g, '');
  const isExact = status === 'exact';
  const isHeavy = status === 'heavy';
  const isLight = status === 'light';
  const isIdle = status === 'idle';

  const lightScaleY = isLight ? Math.max(0.5, Math.min(0.78, fillRatio * 0.9)) : 1;
  const heavyScale = isHeavy ? 1.07 : 1;
  const displayRight = selectedLabel ?? targetPlaceholder;

  const isGold = theme === 'gold';

  return (
    <div className="w-full flex items-center justify-center gap-4 sm:gap-10 lg:gap-14 select-none">
      {/* LEFT GRAPHICAL POUCH / GOLD BOX */}
      <div className="flex flex-col items-center w-[220px] sm:w-[265px] lg:w-[285px]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm sm:text-base font-semibold text-slate-500">{givenTitle}</span>
          <span className="text-lg sm:text-xl font-bold text-blue-700 tabular-nums">
            {givenLabel}
          </span>
        </div>

        <svg
          viewBox="0 0 260 270"
          className="w-full h-[210px] sm:h-[245px] lg:h-[262px] overflow-visible"
          aria-label={`Given ${givenLabel}`}
        >
          <defs>
            <linearGradient id={`p-l-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isGold ? '#FEF9C3' : '#FFFBEB'} />
              <stop offset="55%" stopColor={isGold ? '#FDE047' : '#FDE68A'} />
              <stop offset="100%" stopColor={isGold ? '#CA8A04' : '#D97706'} />
            </linearGradient>
          </defs>

          <ellipse cx="130" cy="254" rx="84" ry="9" fill="#CBD5E1" opacity="0.7" />

          {/* Foil/Velvet Pouch Top Ribbon */}
          <path
            d="M84 20 Q130 8 176 20 L164 56 L96 56 Z"
            fill={isGold ? '#EAB308' : '#F59E0B'}
            stroke={isGold ? '#854D0E' : '#92400E'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="88"
            y="52"
            width="84"
            height="12"
            rx="6"
            fill={isGold ? '#854D0E' : '#92400E'}
          />

          {/* Main Pouch Body */}
          <path
            d="M88 64 L172 64 Q216 96 218 178 Q220 242 180 246 L80 246 Q40 242 42 178 Q44 96 88 64 Z"
            fill={`url(#p-l-${uid})`}
            stroke={isGold ? '#854D0E' : '#92400E'}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />

          <path
            d="M58 112 Q52 166 60 222"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.65"
            fill="none"
          />

          {/* Jewel / Sparkle Badge on Top when Gold */}
          {isGold && (
            <polygon
              points="130,74 146,92 130,110 114,92"
              fill="#FEF08A"
              stroke="#854D0E"
              strokeWidth="2.4"
            />
          )}

          {/* Stitched Label Patch */}
          <rect
            x="48"
            y="126"
            width="164"
            height="70"
            rx="16"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth="3"
          />
          <rect
            x="53"
            y="131"
            width="154"
            height="60"
            rx="12"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="1.6"
            strokeDasharray="5 4"
            opacity="0.7"
          />
          <text
            x="130"
            y="172"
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

          <line
            x1="172"
            y1="64"
            x2="264"
            y2="64"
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

      {/* RIGHT GRAPHICAL POUCH (YOUR ANSWER) */}
      <div className="flex flex-col items-center w-[220px] sm:w-[265px] lg:w-[285px]">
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
          viewBox="0 0 260 270"
          className="w-full h-[210px] sm:h-[245px] lg:h-[262px] overflow-visible"
          animate={isHeavy ? { x: [0, -7, 7, -5, 5, -2, 2, 0] } : { x: 0 }}
          transition={isHeavy ? { duration: 0.36, ease: 'easeInOut' } : { duration: 0.15 }}
          aria-label={`Your pack showing ${displayRight}`}
        >
          <defs>
            <linearGradient id={`p-r-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop
                offset="0%"
                stopColor={
                  isIdle
                    ? '#F8FAFC'
                    : isExact
                    ? '#ECFDF5'
                    : isHeavy || isLight
                    ? '#FFF1F2'
                    : '#FEF9C3'
                }
              />
              <stop
                offset="55%"
                stopColor={
                  isIdle
                    ? '#E2E8F0'
                    : isExact
                    ? '#A7F3D0'
                    : isHeavy || isLight
                    ? '#FECDD3'
                    : '#FDE047'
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
                    : '#CA8A04'
                }
              />
            </linearGradient>
          </defs>

          {isHeavy ? (
            <motion.ellipse
              cx="130"
              cy="254"
              rx="106"
              ry="11"
              fill="#FDA4AF"
              stroke="#E11D48"
              strokeWidth="1.6"
              initial={{ scaleX: 0.4, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.85 }}
            />
          ) : (
            <ellipse cx="130" cy="254" rx="84" ry="9" fill="#CBD5E1" opacity="0.7" />
          )}

          <line
            x1="-4"
            y1="64"
            x2="210"
            y2="64"
            stroke={isExact ? '#059669' : isLight ? '#E11D48' : '#0284C7'}
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.55"
          />

          <motion.g
            style={{ transformOrigin: '130px 246px' }}
            initial={false}
            animate={{
              scaleY: isLight ? lightScaleY : heavyScale,
              scaleX: isHeavy ? 1.08 : isLight ? 0.94 : 1,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <path
              d="M84 20 Q130 8 176 20 L164 56 L96 56 Z"
              fill={
                isIdle
                  ? '#CBD5E1'
                  : isExact
                  ? '#34D399'
                  : isHeavy || isLight
                  ? '#FDA4AF'
                  : '#EAB308'
              }
              stroke={
                isIdle
                  ? '#64748B'
                  : isExact
                  ? '#047857'
                  : isHeavy || isLight
                  ? '#BE123C'
                  : '#854D0E'
              }
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <rect
              x="88"
              y="52"
              width="84"
              height="12"
              rx="6"
              fill={
                isIdle ? '#64748B' : isExact ? '#047857' : isHeavy || isLight ? '#9F1239' : '#854D0E'
              }
            />

            <path
              d="M88 64 L172 64 Q216 96 218 178 Q220 242 180 246 L80 246 Q40 242 42 178 Q44 96 88 64 Z"
              fill={`url(#p-r-${uid})`}
              stroke={
                isIdle
                  ? '#64748B'
                  : isExact
                  ? '#059669'
                  : isHeavy || isLight
                  ? '#BE123C'
                  : '#854D0E'
              }
              strokeWidth="3.4"
              strokeDasharray={isIdle ? '8 6' : undefined}
              strokeLinejoin="round"
            />

            <path
              d="M58 112 Q52 166 60 222"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinecap="round"
              opacity={isIdle ? 0.45 : 0.7}
              fill="none"
            />

            {isHeavy && (
              <g>
                <path d="M196 112 L212 122 L202 134 L218 144" fill="none" stroke="#9F1239" strokeWidth="3" strokeLinecap="round" />
                <path d="M64 114 L48 124 L58 136 L42 146" fill="none" stroke="#9F1239" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}

            <rect
              x="48"
              y="126"
              width="164"
              height="70"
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
              y="131"
              width="154"
              height="60"
              rx="12"
              fill="none"
              stroke={isIdle ? '#CBD5E1' : '#FFFFFF'}
              strokeWidth="1.6"
              strokeDasharray="5 4"
              opacity="0.7"
            />
            <text
              x="130"
              y="172"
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

          {isLight && (
            <g>
              <line
                x1="210"
                y1="68"
                x2="210"
                y2={246 - Math.round(182 * lightScaleY)}
                stroke="#E11D48"
                strokeWidth="2.8"
              />
              <polygon points="210,64 204,74 216,74" fill="#E11D48" />
            </g>
          )}

          {isExact && (
            <motion.g
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <circle cx="192" cy="90" r="17" fill="#059669" stroke="#FFFFFF" strokeWidth="3" />
              <path
                d="M184 90 L190 96 L200 84"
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
 * 3. Compact Double Number Line Strip (mg <-> g context above Stage 2)
 * ============================================================================ */

export interface MgLineNode {
  id: string;
  topValue: string;
  botValue: string;
  askSide: 'top' | 'bot';
}

export const MgDoubleLineStrip: React.FC<{
  nodes: MgLineNode[];
  activeId: string;
  filledMap: Record<string, { top: string; bot: string }>;
}> = ({ nodes, activeId, filledMap }) => {
  const columns = [
    { fixedTop: '1,000 mg', fixedBot: '1 g' },
    { node: nodes[0] },
    { fixedTop: '12,000 mg', fixedBot: '12 g' },
    { node: nodes[1] },
    { node: nodes[2] },
    { node: nodes[3] },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 select-none">
      <div className="grid grid-cols-6 items-center text-center">
        {columns.map((col, idx) => {
          if (!col.node) {
            return (
              <div key={idx} className="flex flex-col items-center">
                <span className="text-xs font-bold text-blue-700 tabular-nums whitespace-nowrap">
                  {col.fixedTop}
                </span>
                <div className="w-full flex items-center justify-center relative h-3 my-0.5">
                  <div className="w-full h-0.5 bg-slate-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-800 z-10" />
                </div>
                <span className="text-xs font-bold text-slate-800 tabular-nums whitespace-nowrap">
                  {col.fixedBot}
                </span>
              </div>
            );
          }

          const m = col.node;
          const isCurrent = m.id === activeId;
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
};
