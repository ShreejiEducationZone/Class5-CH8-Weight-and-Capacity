import React, { useId } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, ArrowDown, Equal } from 'lucide-react';

export type BeakerPourStatus = 'idle' | 'exact' | 'overflow' | 'underfill';

interface MilkCanCompareGameProps {
  givenTitle?: string;
  givenLabel: string;
  targetTitle?: string;
  targetPlaceholder: string; // e.g. '? ml' or '? L'
  selectedLabel: string | null;
  status: BeakerPourStatus;
  /** Ratio of chosen ml to target ml (1 = exact, >1 = overflow, <1 = underfill) */
  fillRatio: number;
}

// Full-body interior liquid calibration (no inner box!)
// Body cylinder starts around y = 86 down to base y = 250; neck rises up to rim y = 24
const CAN_BASE_Y = 250;
const CAN_SHOULDER_Y = 86;
const CAN_RIM_Y = 24;
const TARGET_SURFACE_Y = 128; // 74% of cylindrical body height
const TARGET_HEIGHT = CAN_BASE_Y - TARGET_SURFACE_Y; // 122
const BODY_HEIGHT = CAN_BASE_Y - CAN_SHOULDER_Y; // 164
const OVERFLOW_HEIGHT = CAN_BASE_Y - CAN_RIM_Y + 6; // 232 (surges out of rim)

export function playBeakerSound(outcome: Exclude<BeakerPourStatus, 'idle'>) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (outcome === 'exact') {
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.085);
        gain.gain.setValueAtTime(0.001, now + idx * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.085 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.085);
        osc.stop(now + idx * 0.085 + 0.26);
      });
    } else if (outcome === 'overflow') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.44);
      gain.gain.setValueAtTime(0.001, now + 0.22);
      gain.gain.linearRampToValueAtTime(0.07, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.22);
      osc.stop(now + 0.48);
    } else {
      [260, 196].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        gain.gain.setValueAtTime(0.001, now + idx * 0.1);
        gain.gain.linearRampToValueAtTime(0.05, now + idx * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.2);
      });
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore audio context restrictions
  }
}

// Full inner contour of the Milk Can (from neck down through shoulder & rounded base)
const INNER_CAN_PATH =
  'M89 48 L171 48 L206 82 Q210 87 210 95 L210 232 Q210 250 190 250 L70 250 Q50 250 50 232 L50 95 Q50 87 54 82 Z';

// Outer glass/steel Milk Can silhouette with flared mouth
const OUTER_CAN_PATH =
  'M80 24 Q88 30 88 46 L52 80 Q46 86 46 95 L46 232 Q46 254 70 254 L190 254 Q214 254 214 232 L214 95 Q214 86 208 80 L172 46 Q172 30 180 24';

export const MilkCanCompareGame: React.FC<MilkCanCompareGameProps> = ({
  givenTitle = 'Given Milk Can',
  givenLabel,
  targetTitle = 'Your Milk Can',
  targetPlaceholder,
  selectedLabel,
  status,
  fillRatio,
}) => {
  const uid = useId().replace(/:/g, '');
  const leftClipId = `milk-can-left-${uid}`;
  const rightClipId = `milk-can-right-${uid}`;
  const glassLeftGrad = `glass-left-${uid}`;
  const glassRightGrad = `glass-right-${uid}`;
  const collarLeftGrad = `collar-left-${uid}`;
  const collarRightGrad = `collar-right-${uid}`;
  const milkLeftGrad = `milk-fill-left-${uid}`;
  const milkRightGrad = `milk-fill-right-${uid}`;

  let rightHeight = 0;
  if (status === 'exact') {
    rightHeight = TARGET_HEIGHT;
  } else if (status === 'overflow') {
    rightHeight = OVERFLOW_HEIGHT;
  } else if (status === 'underfill') {
    const clamped = Math.max(0.14, Math.min(0.46, fillRatio * 0.74));
    rightHeight = Math.round(BODY_HEIGHT * clamped);
  }
  const rightSurfaceY = CAN_BASE_Y - rightHeight;

  const isExact = status === 'exact';
  const isOverflow = status === 'overflow';
  const isUnderfill = status === 'underfill';
  const isIdle = status === 'idle';

  const meniscusStroke = isExact
    ? '#059669'
    : isOverflow || isUnderfill
    ? '#E11D48'
    : '#0284C7';

  return (
    <div className="w-full flex items-center justify-center gap-4 sm:gap-10 lg:gap-14 select-none">
      {/* LEFT MILK CAN (GIVEN) */}
      <div className="flex flex-col items-center w-[235px] sm:w-[275px] lg:w-[300px]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm sm:text-base font-semibold text-slate-500">{givenTitle}</span>
          <span className="text-lg sm:text-xl font-bold text-blue-700 tabular-nums">
            {givenLabel}
          </span>
        </div>

        <svg
          viewBox="0 0 260 278"
          className="w-full h-[230px] sm:h-[268px] lg:h-[285px] overflow-visible"
          aria-label={`Given milk can holding ${givenLabel}`}
        >
          <defs>
            <clipPath id={leftClipId}>
              <path d={INNER_CAN_PATH} />
            </clipPath>
            <linearGradient id={glassLeftGrad} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.6" />
              <stop offset="30%" stopColor="#EFF6FF" stopOpacity="0.85" />
              <stop offset="75%" stopColor="#E0F2FE" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id={collarLeftGrad} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="35%" stopColor="#F1F5F9" />
              <stop offset="70%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id={milkLeftGrad} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="28%" stopColor="#FFFFFF" />
              <stop offset="78%" stopColor="#FEFCE8" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>

          {/* Soft floor shadow */}
          <ellipse cx="130" cy="262" rx="84" ry="9" fill="#CBD5E1" opacity="0.7" />

          {/* Steel Side Carrying Handles */}
          <path
            d="M52 84 C26 84 24 122 46 128"
            fill="none"
            stroke="#475569"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M208 84 C234 84 236 122 214 128"
            fill="none"
            stroke="#475569"
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Glass Body Tint Fill */}
          <path
            d={`${OUTER_CAN_PATH} Z`}
            fill={`url(#${glassLeftGrad})`}
          />

          {/* Full-Body Creamy Milk Fill (no inner box!) */}
          <g clipPath={`url(#${leftClipId})`}>
            <rect
              x="46"
              y={TARGET_SURFACE_Y}
              width="168"
              height={TARGET_HEIGHT + 8}
              fill={`url(#${milkLeftGrad})`}
            />
            {/* Volumetric 3D Milk Meniscus Ellipse */}
            <ellipse
              cx="130"
              cy={TARGET_SURFACE_Y}
              rx="81"
              ry="7.5"
              fill="#FFFFFF"
              stroke="#0284C7"
              strokeWidth="2.4"
            />
          </g>

          {/* Metallic Neck Collar & Rim */}
          <path
            d="M80 24 Q88 30 88 46 L172 46 Q172 30 180 24 Z"
            fill={`url(#${collarLeftGrad})`}
            stroke="#334155"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="130"
            cy="24"
            rx="50"
            ry="7"
            fill="#CBD5E1"
            stroke="#334155"
            strokeWidth="2.8"
          />
          <ellipse cx="130" cy="24" rx="40" ry="4.2" fill="#F8FAFC" />

          {/* Vertical Specular Glass Reflection */}
          <path
            d="M64 96 L64 232"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.65"
          />
          <path
            d="M78 58 L62 78"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Graduated Laser Ticks on Left Glass Wall */}
          {[0.25, 0.5, 0.74, 0.9].map((r, idx) => {
            const ty = CAN_BASE_Y - Math.round(BODY_HEIGHT * r);
            const isTarget = idx === 2;
            return (
              <line
                key={idx}
                x1="50"
                y1={ty}
                x2={isTarget ? 74 : 64}
                y2={ty}
                stroke={isTarget ? '#0284C7' : '#64748B'}
                strokeWidth={isTarget ? 2.6 : 1.6}
                opacity={isTarget ? 0.95 : 0.6}
              />
            );
          })}

          {/* Dashed Target Level Guide Extending Right */}
          <line
            x1="52"
            y1={TARGET_SURFACE_Y}
            x2="262"
            y2={TARGET_SURFACE_Y}
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity="0.7"
          />

          {/* Crisp Outer Can Outline */}
          <path
            d={OUTER_CAN_PATH}
            fill="none"
            stroke="#334155"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Clean High-Contrast Measurement Text Directly Inside Can */}
          <text
            x="130"
            y={TARGET_SURFACE_Y + 68}
            textAnchor="middle"
            className="fill-slate-900 font-bold tabular-nums"
            style={{ fontSize: givenLabel.length > 6 ? '24px' : '34px' }}
          >
            {givenLabel}
          </text>
        </svg>
      </div>

      {/* CENTER COMPARISON BRIDGE */}
      <div className="flex flex-col items-center justify-center shrink-0 w-24 sm:w-28 gap-1.5">
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center transition-colors ${
            isExact
              ? 'bg-emerald-50 border-emerald-500 text-emerald-600'
              : isOverflow || isUnderfill
              ? 'bg-rose-50 border-rose-400 text-rose-600'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}
        >
          {isExact ? (
            <Equal size={28} strokeWidth={2.8} />
          ) : isOverflow ? (
            <AlertTriangle size={26} strokeWidth={2.5} />
          ) : isUnderfill ? (
            <ArrowDown size={26} strokeWidth={2.5} />
          ) : (
            <span className="text-2xl font-bold">=</span>
          )}
        </div>
        <span
          className={`text-sm sm:text-base font-bold text-center leading-tight ${
            isExact
              ? 'text-emerald-700'
              : isOverflow || isUnderfill
              ? 'text-rose-700'
              : 'text-slate-500'
          }`}
        >
          {isExact
            ? 'Exact Match'
            : isOverflow
            ? 'Overflow!'
            : isUnderfill
            ? 'Too Low'
            : 'Match Milk'}
        </span>
      </div>

      {/* RIGHT MILK CAN (USER SELECTION / POUR & CRACK) */}
      <div className="flex flex-col items-center w-[235px] sm:w-[275px] lg:w-[300px]">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm sm:text-base font-semibold text-slate-500">{targetTitle}</span>
          <span
            className={`text-lg sm:text-xl font-bold tabular-nums ${
              isExact
                ? 'text-emerald-700'
                : isOverflow || isUnderfill
                ? 'text-rose-700'
                : 'text-blue-700'
            }`}
          >
            {selectedLabel ?? targetPlaceholder}
          </span>
        </div>

        <motion.svg
          viewBox="0 0 260 278"
          className="w-full h-[230px] sm:h-[268px] lg:h-[285px] overflow-visible"
          animate={isOverflow ? { x: [0, -7, 7, -6, 6, -3, 3, 0] } : { x: 0 }}
          transition={
            isOverflow
              ? { duration: 0.36, delay: 0.24, ease: 'easeInOut' }
              : { duration: 0.15 }
          }
          aria-label={`Your milk can currently showing ${selectedLabel ?? targetPlaceholder}`}
        >
          <defs>
            <clipPath id={rightClipId}>
              <path d={INNER_CAN_PATH} />
            </clipPath>
            <linearGradient id={glassRightGrad} x1="0" y1="0" x2="1" y2="0">
              <stop
                offset="0%"
                stopColor={isOverflow ? '#FECDD3' : isExact ? '#A7F3D0' : '#BAE6FD'}
                stopOpacity="0.55"
              />
              <stop
                offset="30%"
                stopColor={isOverflow ? '#FFF1F2' : isExact ? '#ECFDF5' : '#EFF6FF'}
                stopOpacity="0.85"
              />
              <stop
                offset="75%"
                stopColor={isOverflow ? '#FFE4E6' : isExact ? '#D1FAE5' : '#E0F2FE'}
                stopOpacity="0.65"
              />
              <stop
                offset="100%"
                stopColor={isOverflow ? '#FDA4AF' : isExact ? '#6EE7B7' : '#93C5FD'}
                stopOpacity="0.5"
              />
            </linearGradient>
            <linearGradient id={collarRightGrad} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="35%" stopColor="#F1F5F9" />
              <stop offset="70%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id={milkRightGrad} x1="0" y1="0" x2="1" y2="0">
              <stop
                offset="0%"
                stopColor={isOverflow ? '#FECDD3' : isExact ? '#ECFDF5' : '#F1F5F9'}
              />
              <stop
                offset="28%"
                stopColor={isOverflow ? '#FFE4E6' : isExact ? '#FFFFFF' : '#FFFFFF'}
              />
              <stop
                offset="78%"
                stopColor={isOverflow ? '#FFE4E6' : isExact ? '#F0FDF4' : '#FEFCE8'}
              />
              <stop
                offset="100%"
                stopColor={isOverflow ? '#FDA4AF' : isExact ? '#D1FAE5' : '#E2E8F0'}
              />
            </linearGradient>
          </defs>

          {/* Floor Shadow OR Overflow Puddle */}
          {isOverflow ? (
            <motion.ellipse
              cx="130"
              cy="262"
              rx="108"
              ry="12"
              fill="#FDA4AF"
              stroke="#E11D48"
              strokeWidth="1.5"
              initial={{ scaleX: 0.3, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 0.85 }}
              transition={{ duration: 0.35, delay: 0.2 }}
            />
          ) : (
            <ellipse cx="130" cy="262" rx="84" ry="9" fill="#CBD5E1" opacity="0.7" />
          )}

          {/* Steel Side Carrying Handles */}
          <path
            d="M52 84 C26 84 24 122 46 128"
            fill="none"
            stroke={isOverflow ? '#9F1239' : isExact ? '#047857' : '#475569'}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M208 84 C234 84 236 122 214 128"
            fill="none"
            stroke={isOverflow ? '#9F1239' : isExact ? '#047857' : '#475569'}
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Glass Body Tint Fill */}
          <path
            d={`${OUTER_CAN_PATH} Z`}
            fill={`url(#${glassRightGrad})`}
          />

          {/* Rising Milk Fill Directly Inside Full Can Body (no inner box!) */}
          <g clipPath={`url(#${rightClipId})`}>
            <motion.rect
              x="46"
              width="168"
              fill={`url(#${milkRightGrad})`}
              initial={false}
              animate={{
                y: rightSurfaceY,
                height: Math.max(0, rightHeight + 8),
              }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />

            {!isIdle && !isOverflow && (
              <motion.ellipse
                cx="130"
                rx="81"
                ry="7.5"
                fill={isExact ? '#FFFFFF' : '#FFF1F2'}
                stroke={meniscusStroke}
                strokeWidth="2.4"
                initial={false}
                animate={{ cy: rightSurfaceY }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </g>

          {/* Metallic Neck Collar & Rim */}
          <path
            d="M80 24 Q88 30 88 46 L172 46 Q172 30 180 24 Z"
            fill={`url(#${collarRightGrad})`}
            stroke={isExact ? '#059669' : isOverflow ? '#BE123C' : '#334155'}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="130"
            cy="24"
            rx="50"
            ry="7"
            fill={isOverflow ? '#FECDD3' : '#CBD5E1'}
            stroke={isExact ? '#059669' : isOverflow ? '#BE123C' : '#334155'}
            strokeWidth="2.8"
          />
          <ellipse
            cx="130"
            cy="24"
            rx="40"
            ry="4.2"
            fill={isOverflow ? '#FFE4E6' : '#F8FAFC'}
          />

          {/* Dashed Target Guide Line Continuing Across Can */}
          <line
            x1="-4"
            y1={TARGET_SURFACE_Y}
            x2="210"
            y2={TARGET_SURFACE_Y}
            stroke={isExact ? '#059669' : isUnderfill ? '#E11D48' : '#0284C7'}
            strokeWidth="2.2"
            strokeDasharray="6 5"
            opacity={isExact ? 0.92 : 0.7}
          />

          {/* Underfill Shortfall Gap Arrow */}
          {isUnderfill && rightSurfaceY - TARGET_SURFACE_Y > 20 && (
            <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
              <line
                x1="186"
                y1={TARGET_SURFACE_Y + 6}
                x2="186"
                y2={rightSurfaceY - 6}
                stroke="#E11D48"
                strokeWidth="2.6"
              />
              <polygon
                points={`186,${TARGET_SURFACE_Y + 2} 180,${TARGET_SURFACE_Y + 12} 192,${TARGET_SURFACE_Y + 12}`}
                fill="#E11D48"
              />
              <polygon
                points={`186,${rightSurfaceY - 2} 180,${rightSurfaceY - 12} 192,${rightSurfaceY - 12}`}
                fill="#E11D48"
              />
            </motion.g>
          )}

          {/* Overflow Spill Streams Over Mouth & Flying Droplets */}
          {isOverflow && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, delay: 0.2 }}
            >
              {/* Overflowing foam mound on mouth */}
              <ellipse
                cx="130"
                cy="22"
                rx="52"
                ry="9"
                fill="#FFE4E6"
                stroke="#E11D48"
                strokeWidth="2.2"
              />
              {/* Left spill stream */}
              <motion.path
                d="M82 24 Q62 50 42 84 Q32 146 34 256"
                fill="none"
                stroke="#FDA4AF"
                strokeWidth="9"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.28, delay: 0.2 }}
              />
              <motion.path
                d="M82 24 Q62 50 42 84 Q32 146 34 256"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.28, delay: 0.2 }}
              />
              {/* Right spill stream */}
              <motion.path
                d="M178 24 Q198 50 218 84 Q228 146 226 256"
                fill="none"
                stroke="#FDA4AF"
                strokeWidth="9"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.28, delay: 0.2 }}
              />
              <motion.path
                d="M178 24 Q198 50 218 84 Q228 146 226 256"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.28, delay: 0.2 }}
              />
              {/* Splash droplets */}
              <motion.circle
                cx="22"
                cy="118"
                r="4.5"
                fill="#F43F5E"
                initial={{ y: -22, opacity: 0 }}
                animate={{ y: 30, opacity: [0, 1, 0] }}
                transition={{ duration: 0.6, delay: 0.24, repeat: Infinity, repeatDelay: 0.4 }}
              />
              <motion.circle
                cx="238"
                cy="126"
                r="4"
                fill="#F43F5E"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 28, opacity: [0, 1, 0] }}
                transition={{ duration: 0.55, delay: 0.3, repeat: Infinity, repeatDelay: 0.45 }}
              />
            </motion.g>
          )}

          {/* Vertical Specular Glass Reflection */}
          <path
            d="M64 96 L64 232"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.65"
          />

          {/* Graduated Laser Ticks */}
          {[0.25, 0.5, 0.74, 0.9].map((r, idx) => {
            const ty = CAN_BASE_Y - Math.round(BODY_HEIGHT * r);
            const isTarget = idx === 2;
            return (
              <line
                key={idx}
                x1="50"
                y1={ty}
                x2={isTarget ? 74 : 64}
                y2={ty}
                stroke={isTarget ? '#0284C7' : '#64748B'}
                strokeWidth={isTarget ? 2.6 : 1.6}
                opacity={isTarget ? 0.95 : 0.6}
              />
            );
          })}

          {/* Crisp Outer Can Outline */}
          <path
            d={OUTER_CAN_PATH}
            fill="none"
            stroke={isExact ? '#059669' : isOverflow ? '#BE123C' : '#334155'}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Shatter Cracks on Overflow */}
          {isOverflow && (
            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.24, duration: 0.12 }}
            >
              {[
                'M138 148 L106 112 L84 120 L54 90',
                'M138 148 L172 110 L200 94',
                'M138 148 L178 182 L206 208',
                'M138 148 L116 190 L132 224 L106 250',
                'M138 148 L82 174 L52 192',
              ].map((d, idx) => (
                <React.Fragment key={idx}>
                  <motion.path
                    d={d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="4.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.18, delay: 0.24 + idx * 0.02 }}
                  />
                  <motion.path
                    d={d}
                    fill="none"
                    stroke="#BE123C"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.18, delay: 0.24 + idx * 0.02 }}
                  />
                </React.Fragment>
              ))}
              {/* Glass shard chips */}
              <motion.polygon
                points="218,142 232,135 225,152"
                fill="#FFE4E6"
                stroke="#BE123C"
                strokeWidth="1.5"
                initial={{ x: -14, y: -6, opacity: 0, rotate: 0 }}
                animate={{ x: 8, y: 26, opacity: [0, 1, 0.9], rotate: 32 }}
                transition={{ duration: 0.45, delay: 0.26 }}
              />
              <motion.polygon
                points="32,128 44,136 28,144"
                fill="#FFE4E6"
                stroke="#BE123C"
                strokeWidth="1.5"
                initial={{ x: 14, y: -4, opacity: 0, rotate: 0 }}
                animate={{ x: -8, y: 28, opacity: [0, 1, 0.9], rotate: -28 }}
                transition={{ duration: 0.45, delay: 0.28 }}
              />
            </motion.g>
          )}

          {/* Clean High-Contrast Measurement Text Directly Inside Can */}
          <text
            x="130"
            y={
              isIdle
                ? 172
                : isUnderfill
                ? Math.max(108, rightSurfaceY - 26)
                : TARGET_SURFACE_Y + 68
            }
            textAnchor="middle"
            className={`font-bold tabular-nums ${
              isIdle
                ? 'fill-slate-600'
                : isUnderfill
                ? 'fill-rose-700'
                : isOverflow
                ? 'fill-rose-900'
                : 'fill-emerald-900'
            }`}
            style={{
              fontSize:
                (selectedLabel ?? targetPlaceholder).length > 6 ? '24px' : '34px',
            }}
          >
            {selectedLabel ?? targetPlaceholder}
          </text>

          {/* Exact Match Checkmark */}
          {isExact && (
            <motion.g
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.28 }}
            >
              <circle cx="182" cy="100" r="15" fill="#059669" />
              <path
                d="M175 100 L180 105 L189 95"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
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

export const BeakerCompareGame = MilkCanCompareGame;
