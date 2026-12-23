import React from 'react';
import { motion } from 'motion/react';
import { Equal, Plus } from 'lucide-react';

export interface GroceryVisualProps {
  id: string;
  item: string;
  wholeKg: number;
  extraG: number;
  ratePerKg: number;
  wholeCost: number;
  fracCost: number;
  totalCost: number;
  splitWholeOpen: boolean;
  splitExtraOpen: boolean;
  onToggleWhole: () => void;
  onToggleExtra: () => void;
  selectedVal: number | null;
  verified: boolean;
  isWrong: boolean;
}

/** High-detail, layered SVG grocery artwork with rich gradients & shadows (no outer box) */
const GroceryItemArt: React.FC<{ id: string; size?: 'lg' | 'sm' }> = ({ id, size = 'lg' }) => {
  const cls =
    size === 'lg'
      ? 'w-38 h-42 sm:w-46 sm:h-50'
      : 'w-26 h-30 sm:w-32 sm:h-36';
  const uid = `${id}-${size}`;

  switch (id) {
    case 'rice':
      return (
        <svg viewBox="0 0 160 172" className={cls} aria-label="Rice sack">
          <defs>
            <linearGradient id={`sack-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF9E7" />
              <stop offset="55%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#E5A93B" />
            </linearGradient>
            <linearGradient id={`band-${uid}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="162" rx="54" ry="8" fill="#94A3B8" opacity="0.35" />
          {/* Crunched tied top */}
          <path
            d="M54 14 Q80 4 106 14 L96 40 L64 40 Z"
            fill="#D97706"
            stroke="#78350F"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M68 15 L72 37 M80 12 L80 37 M92 15 L88 37" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
          {/* Rope tie */}
          <rect x="60" y="36" width="40" height="9" rx="4.5" fill="#92400E" stroke="#451A03" strokeWidth="1.8" />
          {/* Main burlap body */}
          <path
            d="M60 45 L100 45 Q132 66 134 120 Q135 156 110 158 L50 158 Q25 156 26 120 Q28 66 60 45 Z"
            fill={`url(#sack-${uid})`}
            stroke="#92400E"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Subtle burlap weave & stitch highlights */}
          <path d="M36 66 Q33 102 38 144" stroke="#FFFBEB" strokeWidth="3" strokeLinecap="round" opacity="0.65" fill="none" />
          <path d="M31 104 L129 104 L128 122 L32 122 Z" fill={`url(#band-${uid})`} opacity="0.9" />
          {/* Rice bowl emblem */}
          <circle cx="80" cy="84" r="22" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="2.5" />
          <path d="M64 85 Q80 103 96 85 Z" fill="#2563EB" />
          <ellipse cx="80" cy="84" rx="14" ry="6" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.5" />
          <circle cx="75" cy="82" r="1.4" fill="#94A3B8" />
          <circle cx="81" cy="80" r="1.4" fill="#94A3B8" />
          <circle cx="86" cy="83" r="1.4" fill="#94A3B8" />
        </svg>
      );

    case 'flour':
      return (
        <svg viewBox="0 0 160 172" className={cls} aria-label="Wheat flour sack">
          <defs>
            <linearGradient id={`flour-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="60%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#FCD34D" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="162" rx="54" ry="8" fill="#94A3B8" opacity="0.35" />
          {/* Folded paper flour bag */}
          <path
            d="M40 28 Q80 20 120 28 L128 146 Q128 158 112 158 L48 158 Q32 158 32 146 Z"
            fill={`url(#flour-${uid})`}
            stroke="#B45309"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M40 28 L120 28 L116 42 L44 42 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2.4" />
          {/* Side fold crease */}
          <path d="M44 44 L40 152" stroke="#FFFFFF" strokeWidth="3" opacity="0.7" />
          {/* Wheat emblem */}
          <circle cx="80" cy="96" r="28" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.4" />
          <line x1="80" y1="117" x2="80" y2="74" stroke="#92400E" strokeWidth="2.8" strokeLinecap="round" />
          {[82, 93, 104].map((y) => (
            <g key={y}>
              <ellipse cx="71" cy={y} rx="6.5" ry="3.5" transform={`rotate(-35 71 ${y})`} fill="#D97706" />
              <ellipse cx="89" cy={y} rx="6.5" ry="3.5" transform={`rotate(35 89 ${y})`} fill="#D97706" />
            </g>
          ))}
        </svg>
      );

    case 'sugar':
      return (
        <svg viewBox="0 0 160 172" className={cls} aria-label="Sugar bag">
          <defs>
            <linearGradient id={`sugar-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="162" rx="52" ry="8" fill="#94A3B8" opacity="0.35" />
          <rect
            x="34"
            y="24"
            width="92"
            height="134"
            rx="18"
            fill={`url(#sugar-${uid})`}
            stroke="#0284C7"
            strokeWidth="3"
          />
          <path d="M36 58 L124 58 L124 114 L36 114 Z" fill="#0284C7" opacity="0.14" />
          {/* Sparkle sugar cubes */}
          <rect x="55" y="76" width="22" height="22" rx="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
          <rect x="82" y="83" width="22" height="22" rx="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
          <rect x="68" y="60" width="22" height="22" rx="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.4" />
          <path d="M46 36 L46 146" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'chana':
      return (
        <svg viewBox="0 0 160 172" className={cls} aria-label="Chana dal sack">
          <defs>
            <linearGradient id={`chana-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEFCE8" />
              <stop offset="60%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#EAB308" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="162" rx="54" ry="8" fill="#94A3B8" opacity="0.35" />
          <path
            d="M38 28 Q80 18 122 28 L126 144 Q126 158 108 158 L52 158 Q34 158 34 144 Z"
            fill={`url(#chana-${uid})`}
            stroke="#A16207"
            strokeWidth="3"
          />
          <circle cx="80" cy="94" r="30" fill="#FEF9C3" stroke="#A16207" strokeWidth="2.4" />
          {/* Golden dal grains */}
          {[
            [68, 84],
            [82, 80],
            [93, 91],
            [74, 96],
            [85, 102],
            [66, 100],
            [79, 90],
          ].map(([cx, cy], idx) => (
            <ellipse key={idx} cx={cx} cy={cy} rx="5.5" ry="4" fill="#CA8A04" stroke="#854D0E" strokeWidth="1.2" />
          ))}
        </svg>
      );

    case 'besan':
      return (
        <svg viewBox="0 0 160 172" className={cls} aria-label="Besan pack">
          <defs>
            <linearGradient id={`besan-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="65%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="162" rx="52" ry="8" fill="#94A3B8" opacity="0.35" />
          <rect
            x="36"
            y="24"
            width="88"
            height="134"
            rx="16"
            fill={`url(#besan-${uid})`}
            stroke="#B45309"
            strokeWidth="3"
          />
          <rect x="38" y="48" width="84" height="72" fill="#FEF3C7" opacity="0.8" />
          <circle cx="80" cy="84" r="25" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.4" />
          <path d="M60 96 Q80 66 100 96 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" />
        </svg>
      );

    default:
      // Jaggery (Gur) rich golden blocks on plate
      return (
        <svg viewBox="0 0 160 172" className={cls} aria-label="Jaggery blocks">
          <defs>
            <linearGradient id={`gur-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <ellipse cx="80" cy="162" rx="56" ry="8" fill="#94A3B8" opacity="0.35" />
          {/* Steel plate */}
          <path d="M20 138 L140 138 L128 154 L32 154 Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2.8" strokeLinejoin="round" />
          {/* Back block */}
          <rect x="44" y="48" width="72" height="50" rx="10" fill={`url(#gur-${uid})`} stroke="#78350F" strokeWidth="2.8" />
          {/* Front blocks */}
          <rect x="30" y="88" width="52" height="50" rx="10" fill="#B45309" stroke="#78350F" strokeWidth="2.8" />
          <rect x="78" y="88" width="52" height="50" rx="10" fill="#F59E0B" stroke="#78350F" strokeWidth="2.8" />
          <path d="M38 98 L72 98 M86 98 L120 98" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
  }
};

/** Clean visual 10-bar gauge showing extraG as part of 1 kg */
const FractionKgGauge: React.FC<{ extraG: number }> = ({ extraG }) => {
  const tenths = Math.round(extraG / 100);
  const label =
    extraG === 500
      ? '½ kg'
      : extraG === 250
      ? '¼ kg'
      : `${tenths}/10 kg`;

  return (
    <div className="flex flex-col items-center gap-1 mt-1">
      <div className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, idx) => {
          const filled = extraG === 250 ? idx < 2 : idx < tenths;
          const halfFilled = extraG === 250 && idx === 2;
          return (
            <div
              key={idx}
              className={`w-3 h-3.5 rounded-xs border ${
                filled
                  ? 'bg-blue-600 border-blue-700'
                  : halfFilled
                  ? 'bg-blue-300 border-blue-500'
                  : 'bg-white border-slate-300'
              }`}
            />
          );
        })}
      </div>
      <span className="text-base font-bold text-blue-700 tabular-nums">{label}</span>
    </div>
  );
};

export const GroceryCounterVisual: React.FC<GroceryVisualProps> = ({
  id,
  item,
  wholeKg,
  extraG,
  ratePerKg,
  wholeCost,
  fracCost,
  totalCost,
  splitWholeOpen,
  splitExtraOpen,
  onToggleWhole,
  onToggleExtra,
  selectedVal,
  verified,
  isWrong,
}) => {
  const hasExtra = extraG > 0;

  return (
    <div className="w-full flex items-center justify-center gap-6 sm:gap-10 flex-wrap select-none">
      {/* 1. Open-Canvas Whole kg Sack + Brass Rate Tag (NO outer card box) */}
      <button
        type="button"
        onClick={onToggleWhole}
        className="group flex flex-col items-center cursor-pointer focus:outline-none"
      >
        <div className="relative flex items-center justify-center">
          <GroceryItemArt id={id} size="lg" />
          <div className="absolute top-1 -right-4 px-3 py-1 rounded-xl bg-amber-100 border-2 border-amber-500 text-amber-950 text-base font-bold tabular-nums shadow-xs">
            ₹{ratePerKg}/kg
          </div>
        </div>

        <span className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
          {wholeKg} kg {item}
        </span>

        <span
          className={`text-lg sm:text-xl font-bold tabular-nums mt-0.5 transition-colors ${
            splitWholeOpen ? 'text-amber-700' : 'text-blue-600 group-hover:text-blue-800'
          }`}
        >
          {splitWholeOpen
            ? hasExtra || verified
              ? `${wholeKg} × ₹${ratePerKg} = ₹${wholeCost}`
              : `${wholeKg} × ₹${ratePerKg} = ₹?`
            : 'Tap sack to see kg cost'}
        </span>
      </button>

      {/* 2. Open-Canvas Extra Grams Pouch (when extraG > 0) */}
      {hasExtra && (
        <>
          <Plus size={34} className="text-slate-400 shrink-0 mb-8" />

          <button
            type="button"
            onClick={onToggleExtra}
            className="group flex flex-col items-center cursor-pointer focus:outline-none"
          >
            <GroceryItemArt id={id} size="sm" />
            <span className="text-2xl sm:text-3xl font-bold text-blue-800 tabular-nums mt-1">
              {extraG} g
            </span>
            <FractionKgGauge extraG={extraG} />
            <span
              className={`text-lg sm:text-xl font-bold tabular-nums mt-0.5 transition-colors ${
                splitExtraOpen ? 'text-blue-700' : 'text-blue-600 group-hover:text-blue-800'
              }`}
            >
              {splitExtraOpen ? `= ₹${fracCost}` : 'Tap packet for extra g'}
            </span>
          </button>
        </>
      )}

      <Equal size={34} className="text-slate-400 shrink-0 mb-8" />

      {/* 3. Open, Bold Counter Readout (NO ugly dark rectangle box) */}
      <motion.div
        key={`${id}-${verified}-${selectedVal}`}
        initial={{ opacity: 0.9 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center min-w-[170px] sm:min-w-[200px]"
      >
        <span
          className={`text-base sm:text-lg font-semibold mb-1 ${
            verified
              ? 'text-emerald-700'
              : isWrong
              ? 'text-rose-700'
              : 'text-slate-500'
          }`}
        >
          Total {item} Cost
        </span>
        <div
          className={`text-5xl sm:text-6xl font-bold tabular-nums tracking-tight pb-2 border-b-4 transition-colors ${
            verified
              ? 'text-emerald-700 border-emerald-500'
              : isWrong
              ? 'text-rose-700 border-rose-400'
              : 'text-slate-900 border-blue-600'
          }`}
        >
          ₹{verified ? totalCost : selectedVal ?? ' ?'}
        </div>
        <span className="text-base font-medium text-slate-500 mt-2 tabular-nums">
          {hasExtra ? `${wholeKg} kg ${extraG} g` : `${wholeKg} kg`} @ ₹{ratePerKg}/kg
        </span>
      </motion.div>
    </div>
  );
};
