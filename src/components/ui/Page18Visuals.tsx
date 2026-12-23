import React from 'react';
import { motion } from 'motion/react';
import { Equal, Plus } from 'lucide-react';

/** Crisp SVG Litre Tank + Small ml Drop/Cup for Page 18 */
export const DevMilkVisual: React.FC<{
  selectedOpt: string | null;
  verified: boolean;
}> = ({ selectedOpt, verified }) => (
  <div className="w-full flex items-center justify-center gap-5 sm:gap-10 select-none">
    {/* 1 Litre Milk Jug */}
    <div className="flex flex-col items-center gap-1.5">
      <svg viewBox="0 0 110 148" className="w-26 h-36 sm:w-32 sm:h-42" aria-label="1 litre milk can">
        <ellipse cx="55" cy="142" rx="34" ry="5" fill="#CBD5E1" opacity="0.6" />
        <rect x="35" y="6" width="40" height="12" rx="4" fill="#475569" />
        <path
          d="M35 18 L75 18 L90 46 L90 128 Q90 138 78 138 L32 138 Q20 138 20 128 L20 46 Z"
          fill="#DBEAFE"
          stroke="#334155"
          strokeWidth="2.8"
        />
        <path
          d="M23 48 L87 48 L87 127 Q87 135 77 135 L33 135 Q23 135 23 127 Z"
          fill="#FFFFFF"
        />
        <ellipse cx="55" cy="48" rx="32" ry="5" fill="#FEF9C3" stroke="#0284C7" strokeWidth="2.2" />
        <text x="55" y="96" textAnchor="middle" className="fill-slate-900 font-bold" style={{ fontSize: '22px' }}>
          1 L
        </text>
      </svg>
      <span className="text-base sm:text-lg font-bold text-blue-700 tabular-nums">1,000 ml</span>
    </div>

    <Plus size={30} className="text-slate-400 shrink-0 mb-8" />

    {/* 500 ml Extra Milk Bottle */}
    <div className="flex flex-col items-center gap-1.5">
      <svg viewBox="0 0 90 148" className="w-22 h-36 sm:w-26 sm:h-42" aria-label="500 ml extra milk">
        <ellipse cx="45" cy="142" rx="28" ry="4.5" fill="#CBD5E1" opacity="0.6" />
        <rect x="31" y="34" width="28" height="10" rx="3" fill="#0284C7" />
        <path
          d="M31 44 L59 44 L70 68 L70 128 Q70 138 60 138 L30 138 Q20 138 20 128 L20 68 Z"
          fill="#DBEAFE"
          stroke="#0284C7"
          strokeWidth="2.6"
        />
        <path
          d="M23 72 L67 72 L67 127 Q67 135 59 135 L31 135 Q23 135 23 127 Z"
          fill="#FFFFFF"
        />
        <ellipse cx="45" cy="72" rx="22" ry="4" fill="#FEF9C3" stroke="#0284C7" strokeWidth="2" />
      </svg>
      <span className="text-base sm:text-lg font-bold text-sky-700 tabular-nums">500 ml extra</span>
    </div>

    <Equal size={30} className="text-slate-400 shrink-0 mb-8" />

    {/* Combined Sunday Milk Jug */}
    <div className="flex flex-col items-center gap-1.5">
      <svg viewBox="0 0 124 148" className="w-30 h-36 sm:w-36 sm:h-42" aria-label="Sunday total milk">
        <ellipse cx="62" cy="142" rx="40" ry="5" fill="#CBD5E1" opacity="0.65" />
        <path
          d="M16 18 Q24 14 30 18 L94 18 Q102 14 108 18 L100 128 Q100 138 88 138 L36 138 Q24 138 24 128 Z"
          fill={verified ? '#ECFDF5' : '#EFF6FF'}
          stroke={verified ? '#059669' : selectedOpt ? '#E11D48' : '#2563EB'}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {verified && (
          <motion.path
            d="M26 38 L98 38 L97 127 Q97 135 87 135 L37 135 Q27 135 27 127 Z"
            fill="#FFFFFF"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        )}
        {verified && (
          <ellipse cx="62" cy="38" rx="36" ry="5" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
        )}
        <text
          x="62"
          y="94"
          textAnchor="middle"
          className={`font-bold tabular-nums ${
            verified ? 'fill-emerald-700' : selectedOpt ? 'fill-rose-700' : 'fill-blue-700'
          }`}
          style={{ fontSize: '30px' }}
        >
          {verified ? '✓' : '?'}
        </text>
      </svg>
      <span className={`text-base sm:text-lg font-bold tabular-nums ${verified ? 'text-emerald-700' : 'text-slate-600'}`}>
        {verified ? '1,500 ml total' : 'Total Sunday Milk'}
      </span>
    </div>
  </div>
);

/** Mary vs Daisy Twin Visual Bottle Comparison */
export const MaryVsDaisyVisual: React.FC<{
  personPick: 'daisy' | 'mary' | null;
  verified: boolean;
  wrong: boolean;
  onPick: (p: 'daisy' | 'mary') => void;
}> = ({ personPick, verified, wrong, onPick }) => {
  const candidates = [
    {
      id: 'daisy' as const,
      name: 'Daisy wrote',
      val: '1,040 ml',
      meaning: '1 L + 40 ml',
      extraLevelY: 112, // tiny 40 ml sliver at bottom
    },
    {
      id: 'mary' as const,
      name: 'Mary wrote',
      val: '1,400 ml',
      meaning: '1 L + 400 ml',
      extraLevelY: 66, // substantial 400 ml fill
    },
  ];

  return (
    <div className="w-full flex items-center justify-center gap-6 sm:gap-12 select-none">
      {candidates.map((c) => {
        const selected = personPick === c.id;
        const isRight = verified && c.id === 'mary';
        const isWrongPick = !verified && wrong && selected;
        return (
          <button
            key={c.id}
            type="button"
            disabled={verified}
            onClick={() => onPick(c.id)}
            className={`flex flex-col items-center px-6 py-4 rounded-2xl border-2 transition-colors cursor-pointer ${
              isRight
                ? 'bg-emerald-50 border-emerald-500'
                : isWrongPick
                ? 'bg-rose-50 border-rose-400'
                : selected
                ? 'bg-blue-50 border-blue-600'
                : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50'
            }`}
          >
            <span className="text-lg font-bold text-slate-700 mb-2">{c.name}</span>

            <div className="flex items-end gap-3 mb-2">
              {/* Full 1 L Jar */}
              <div className="flex flex-col items-center gap-1">
                <svg viewBox="0 0 64 128" className="w-16 h-32" aria-label="1 litre jar">
                  <rect x="8" y="10" width="48" height="112" rx="10" fill="#E0F2FE" stroke="#334155" strokeWidth="2.6" />
                  <rect x="10" y="24" width="44" height="96" rx="8" fill="#38BDF8" opacity="0.88" />
                  <ellipse cx="32" cy="24" rx="22" ry="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
                  <text x="32" y="76" textAnchor="middle" className="fill-white font-bold" style={{ fontSize: '18px' }}>
                    1 L
                  </text>
                </svg>
                <span className="text-sm font-semibold text-slate-600">1,000 ml</span>
              </div>

              <Plus size={20} className="text-slate-400 mb-14 shrink-0" />

              {/* Extra ml Jar showing physical height difference: 40 ml vs 400 ml */}
              <div className="flex flex-col items-center gap-1">
                <svg viewBox="0 0 64 128" className="w-16 h-32" aria-label={c.meaning}>
                  <rect x="8" y="10" width="48" height="112" rx="10" fill="#F8FAFC" stroke="#334155" strokeWidth="2.6" />
                  {/* Target 400 ml dashed mark */}
                  <line x1="10" y1="66" x2="54" y2="66" stroke="#0284C7" strokeWidth="2" strokeDasharray="4 4" />
                  <rect
                    x="10"
                    y={c.extraLevelY}
                    width="44"
                    height={120 - c.extraLevelY}
                    rx="6"
                    fill={c.id === 'mary' ? '#38BDF8' : '#FB7185'}
                    opacity="0.88"
                  />
                  <ellipse
                    cx="32"
                    cy={c.extraLevelY}
                    rx="22"
                    ry="3.5"
                    fill={c.id === 'mary' ? '#BAE6FD' : '#FECDD3'}
                  />
                </svg>
                <span
                  className={`text-sm font-bold tabular-nums ${
                    c.id === 'mary' ? 'text-blue-700' : 'text-rose-700'
                  }`}
                >
                  {c.id === 'mary' ? '400 ml' : '40 ml'}
                </span>
              </div>
            </div>

            <div className="text-3xl font-bold tabular-nums text-slate-900">{c.val}</div>
            <div className="text-base font-medium text-slate-500">{c.meaning}</div>
          </button>
        );
      })}
    </div>
  );
};

/** Stage 2 Conversion Visual: Split Containers + Live 4-Digit Place-Value Slots */
export const ConversionPlaceValueVisual: React.FC<{
  direction: 'to-ml' | 'to-lml';
  promptLeft: string;
  litresPart: number;
  mlPart: number;
  previewVal: number | null;
  verified: boolean;
  isWrong: boolean;
}> = ({ direction, promptLeft, litresPart, mlPart, previewVal, verified, isWrong }) => {
  const activeVal = previewVal ?? 0;
  const hasVal = previewVal !== null && previewVal > 0;
  const thVal = Math.floor(activeVal / 1000);
  const remStr = String(activeVal % 1000).padStart(3, '0');

  return (
    <div className="w-full flex flex-col items-center gap-5 select-none">
      {/* Big Visual Equation Row */}
      <div className="flex items-center justify-center gap-5 sm:gap-9 flex-wrap">
        {/* Left: Given Vessel(s) */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center gap-1">
            <svg viewBox="0 0 96 124" className="w-22 h-28 sm:w-26 sm:h-32" aria-label={`${litresPart} litres`}>
              <ellipse cx="48" cy="118" rx="30" ry="4.5" fill="#CBD5E1" opacity="0.6" />
              <path
                d="M16 14 L80 14 L74 108 Q73.5 114 66 114 L30 114 Q22.5 114 22 108 Z"
                fill="#E0F2FE"
                stroke="#0284C7"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M19 32 L77 32 L72 107 Q71.5 111 65 111 L31 111 Q24.5 111 24 107 Z"
                fill="#38BDF8"
                opacity="0.88"
              />
              <ellipse cx="48" cy="32" rx="29" ry="4.5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
              <text x="48" y="77" textAnchor="middle" className="fill-white font-bold tabular-nums" style={{ fontSize: '22px' }}>
                {direction === 'to-ml' ? `${litresPart} L` : verified ? `${litresPart} L` : 'ml'}
              </text>
            </svg>
            <span className="text-base font-bold text-slate-900 tabular-nums">
              {direction === 'to-ml'
                ? verified
                  ? `${litresPart} L (${(litresPart * 1000).toLocaleString()} ml)`
                  : `${litresPart} L`
                : promptLeft}
            </span>
          </div>

          {direction === 'to-ml' && (
            <>
              <Plus size={24} className="text-slate-400 mb-6 shrink-0" />
              <div className="flex flex-col items-center gap-1">
                <svg viewBox="0 0 68 96" className="w-15 h-22 sm:w-18 sm:h-26" aria-label={`${mlPart} ml`}>
                  <ellipse cx="34" cy="90" rx="19" ry="3.5" fill="#CBD5E1" opacity="0.6" />
                  <path
                    d="M12 12 L56 12 L50 82 Q49.5 86 44 86 L24 86 Q18.5 86 18 82 Z"
                    fill="#F8FAFC"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M16 58 L52 58 L48.5 81 Q48 84 43.5 84 L24.5 84 Q20 84 19.5 81 Z"
                    fill="#38BDF8"
                    opacity="0.88"
                  />
                </svg>
                <span className="text-base font-bold text-blue-700 tabular-nums">{mlPart} ml</span>
              </div>
            </>
          )}
        </div>

        <Equal size={30} className="text-slate-400 shrink-0 mb-5" />

        {/* Right: Live 4-Digit Place-Value Slots (Th | H | T | O) */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2.5 sm:gap-3">
            {[
              { label: 'Th (Litres)', val: hasVal ? String(thVal) : '?', isLitre: true },
              { label: 'Hundreds', val: hasVal ? remStr[0] : '?', isZero: hasVal && remStr[0] === '0' },
              { label: 'Tens', val: hasVal ? remStr[1] : '?', isZero: hasVal && remStr[1] === '0' },
              { label: 'Ones', val: hasVal ? remStr[2] : '?' },
            ].map((slot) => (
              <div key={slot.label} className="flex flex-col items-center gap-1">
                <div
                  className={`min-w-[4.25rem] sm:min-w-[5.25rem] px-2.5 h-20 sm:h-22 rounded-2xl border-2 flex items-center justify-center text-3xl sm:text-4xl font-bold tabular-nums transition-colors ${
                    verified
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : isWrong && hasVal
                      ? 'bg-rose-50 border-rose-400 text-rose-800'
                      : slot.isZero
                      ? 'bg-amber-50 border-amber-400 text-amber-800'
                      : slot.isLitre && hasVal
                      ? 'bg-blue-50 border-blue-500 text-blue-800'
                      : 'bg-white border-slate-300 text-slate-500'
                  }`}
                >
                  {slot.val}
                </div>
                <span className="text-sm font-semibold text-slate-600 whitespace-nowrap">
                  {slot.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 text-sm font-medium text-slate-500">
            Last 3 slots (H · T · O) always hold the ml digits!
          </div>
        </div>
      </div>
    </div>
  );
};
