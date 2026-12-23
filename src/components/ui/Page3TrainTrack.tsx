import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, GripVertical } from 'lucide-react';

export type TrackSlotId = 'b3' | 'arc' | 'b8' | 't15' | 'b20' | 't25' | 'b30';

export interface TrackTile {
  id: string;
  label: string;
  kind: 'kg' | 'g' | 'mult';
  /** Grams equivalent for kg/g tiles (used for clear balance feedback) */
  gramsVal?: number;
}

export interface TrackColumn {
  colIdx: number;
  topFixed?: string;
  topBlankId?: TrackSlotId;
  topKgVal: number;
  botFixed?: string;
  botBlankId?: TrackSlotId;
  botGramsVal: number;
}

export const TRACK_COLUMNS: TrackColumn[] = [
  { colIdx: 0, topFixed: '1 kg', topKgVal: 1, botFixed: '1,000 g', botGramsVal: 1000 },
  { colIdx: 1, topFixed: '3 kg', topKgVal: 3, botBlankId: 'b3', botGramsVal: 3000 },
  { colIdx: 2, topFixed: '8 kg', topKgVal: 8, botBlankId: 'b8', botGramsVal: 8000 },
  { colIdx: 3, topBlankId: 't15', topKgVal: 15, botFixed: '15,000 g', botGramsVal: 15000 },
  { colIdx: 4, topFixed: '20 kg', topKgVal: 20, botBlankId: 'b20', botGramsVal: 20000 },
  { colIdx: 5, topBlankId: 't25', topKgVal: 25, botFixed: '25,000 g', botGramsVal: 25000 },
  { colIdx: 6, topFixed: '30 kg', topKgVal: 30, botBlankId: 'b30', botGramsVal: 30000 },
];

export const SLOT_ANSWERS: Record<TrackSlotId, string> = {
  b3: '3,000 g',
  arc: '× 3',
  b8: '8,000 g',
  t15: '15 kg',
  b20: '20,000 g',
  t25: '25 kg',
  b30: '30,000 g',
};

export const SLOT_CLUES: Record<TrackSlotId, string> = {
  b3: '3 kg × 1,000 = 3,000 g so both rails balance at 3 kg.',
  arc: '1,000 g × 3 = 3,000 g — the same × 3 jump as the top rail!',
  b8: '8 kg × 1,000 = 8,000 g on the grams rail.',
  t15: '15,000 g ÷ 1,000 = 15 kg on the kilograms rail.',
  b20: '20 kg × 1,000 = 20,000 g on the grams rail.',
  t25: '25,000 g ÷ 1,000 = 25 kg on the kilograms rail.',
  b30: '30 kg × 1,000 = 30,000 g at the final station.',
};

/** All draggable tiles (7 exact NCERT answers + 3 place-value distractors in a mixed order) */
export const TRACK_TILES: TrackTile[] = [
  { id: 'tile-20000g', label: '20,000 g', kind: 'g', gramsVal: 20000 },
  { id: 'tile-15kg', label: '15 kg', kind: 'kg', gramsVal: 15000 },
  { id: 'tile-300g', label: '300 g', kind: 'g', gramsVal: 300 },
  { id: 'tile-x3', label: '× 3', kind: 'mult' },
  { id: 'tile-8000g', label: '8,000 g', kind: 'g', gramsVal: 8000 },
  { id: 'tile-25kg', label: '25 kg', kind: 'kg', gramsVal: 25000 },
  { id: 'tile-3000g', label: '3,000 g', kind: 'g', gramsVal: 3000 },
  { id: 'tile-150kg', label: '150 kg', kind: 'kg', gramsVal: 150000 },
  { id: 'tile-30000g', label: '30,000 g', kind: 'g', gramsVal: 30000 },
  { id: 'tile-x10', label: '× 10', kind: 'mult' },
];

const COL_CENTERS_X = [70, 210, 350, 490, 630, 770, 910];

// Subtle synthesized train audio effects (zero external files needed)
function playTone(
  freqs: number[],
  duration = 0.14,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08
) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + idx * 0.07);
      gain.gain.setValueAtTime(0.001, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + idx * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + duration + 0.02);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // AudioContext blocked or unavailable; silent fallback
  }
}

interface DragState {
  tile: TrackTile;
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

interface Page3TrainTrackProps {
  filledSlots: Partial<Record<TrackSlotId, string>>;
  onPlaceSlot: (slotId: TrackSlotId, tile: TrackTile) => void;
  wrongFeedback: { slotId: TrackSlotId; message: string } | null;
  lastLockedSlot: TrackSlotId | null;
  allComplete: boolean;
}

export const Page3TrainTrack: React.FC<Page3TrainTrackProps> = ({
  filledSlots,
  onPlaceSlot,
  wrongFeedback,
  lastLockedSlot,
  allComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedTile, setSelectedTile] = useState<TrackTile | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<TrackSlotId | null>(null);

  // Furthest contiguous balanced column index starting from Col 0 (0..6)
  // Crossing from 1 kg (Col 0) to 3 kg (Col 1) requires BOTH 3,000 g (b3) AND × 3 (arc)
  const furthestReadyCol = useMemo(() => {
    let maxCol = 0;
    for (let i = 1; i < TRACK_COLUMNS.length; i++) {
      const col = TRACK_COLUMNS[i];
      const blankId = col.topBlankId ?? col.botBlankId;
      const arcReady = i !== 1 || Boolean(filledSlots.arc);
      if (blankId && filledSlots[blankId] && arcReady) {
        maxCol = i;
      } else {
        break;
      }
    }
    return maxCol;
  }, [filledSlots]);

  const placedLabelsSet = useMemo(
    () => new Set(Object.values(filledSlots).filter(Boolean) as string[]),
    [filledSlots]
  );

  // Play whistle when all 7 blanks complete
  const prevCompleteRef = useRef(false);
  useEffect(() => {
    if (allComplete && !prevCompleteRef.current) {
      playTone([523.25, 659.25, 783.99], 0.28, 'triangle', 0.09);
    }
    prevCompleteRef.current = allComplete;
  }, [allComplete]);

  // Find closest open drop slot under screen coordinates (x, y)
  const findHitSlot = (x: number, y: number): TrackSlotId | null => {
    const root = containerRef.current;
    if (!root) return null;
    const nodes = root.querySelectorAll<HTMLElement>('[data-drop-slot]');
    let bestId: TrackSlotId | null = null;
    let bestDist = Infinity;
    nodes.forEach((el) => {
      const slotId = el.dataset.dropSlot as TrackSlotId | undefined;
      if (!slotId || filledSlots[slotId]) return;
      const rect = el.getBoundingClientRect();
      // Generous magnetic padding around each slot for effortless dropping
      const pad = 18;
      if (
        x >= rect.left - pad &&
        x <= rect.right + pad &&
        y >= rect.top - pad &&
        y <= rect.bottom + pad
      ) {
        const cx = (rect.left + rect.right) / 2;
        const cy = (rect.top + rect.bottom) / 2;
        const d = Math.hypot(x - cx, y - cy);
        if (d < bestDist) {
          bestDist = d;
          bestId = slotId;
        }
      }
    });
    return bestId;
  };

  const attemptDrop = (slotId: TrackSlotId, tile: TrackTile) => {
    const isRight = tile.label === SLOT_ANSWERS[slotId];
    if (isRight) {
      playTone([587.33, 880], 0.16, 'triangle', 0.08);
    } else {
      playTone([220, 185], 0.16, 'sawtooth', 0.05);
    }
    onPlaceSlot(slotId, tile);
    setSelectedTile(null);
  };

  const dragStateRef = useRef<DragState | null>(null);
  dragStateRef.current = dragState;

  const isDraggingActive = Boolean(dragState);

  // Global pointer tracking for smooth 60fps drag-and-drop on desktop mouse & touch
  useEffect(() => {
    if (!isDraggingActive) return;

    const handlePointerMove = (e: PointerEvent) => {
      const curr = dragStateRef.current;
      if (!curr) return;
      const dist = Math.hypot(e.clientX - curr.startX, e.clientY - curr.startY);
      const moved = curr.moved || dist > 6;
      const next: DragState = { ...curr, x: e.clientX, y: e.clientY, moved };
      dragStateRef.current = next;
      setDragState(next);
      if (moved) {
        setHoveredSlot(findHitSlot(e.clientX, e.clientY));
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const curr = dragStateRef.current;
      if (!curr) return;
      if (curr.moved) {
        const hitSlot = findHitSlot(e.clientX, e.clientY);
        if (hitSlot) {
          attemptDrop(hitSlot, curr.tile);
        }
      } else {
        // Short tap/click on a tray tile toggles click-to-place selection
        setSelectedTile((prev) => (prev?.id === curr.tile.id ? null : curr.tile));
      }
      dragStateRef.current = null;
      setDragState(null);
      setHoveredSlot(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDraggingActive]);

  const handleSlotClick = (slotId: TrackSlotId) => {
    if (filledSlots[slotId]) return;
    if (!selectedTile) return;
    attemptDrop(slotId, selectedTile);
  };

  const trainTargetX = COL_CENTERS_X[furthestReadyCol];

  const isShaking = Boolean(wrongFeedback);

  const renderSlot = (slotId: TrackSlotId, placeholder: string) => {
    const filled = filledSlots[slotId];
    const isHovered = hoveredSlot === slotId;
    const isWrongHere = wrongFeedback?.slotId === slotId;
    const isJustLocked = lastLockedSlot === slotId;
    const canTapPlace = Boolean(selectedTile) && !filled;

    if (filled) {
      return (
        <motion.div
          key={`filled-${slotId}`}
          initial={isJustLocked ? { scale: 0.85, opacity: 0.6 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-emerald-50 border-2 border-emerald-500 text-emerald-900 font-bold text-sm sm:text-base lg:text-lg tabular-nums whitespace-nowrap"
        >
          <span>{filled}</span>
          <CheckCircle2 size={14} className="text-emerald-600 shrink-0 hidden sm:inline" />
        </motion.div>
      );
    }

    const needsArcBridge = slotId === 'arc' && Boolean(filledSlots.b3) && !filled;

    return (
      <motion.button
        type="button"
        data-drop-slot={slotId}
        onClick={() => handleSlotClick(slotId)}
        animate={isWrongHere ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.3 }}
        aria-label={`Drop answer for ${placeholder}`}
        className={`min-w-[68px] sm:min-w-[84px] min-h-[38px] px-2.5 py-1 rounded-lg border-2 border-dashed font-bold text-sm sm:text-base tabular-nums whitespace-nowrap transition-all cursor-pointer flex items-center justify-center ${
          isWrongHere
            ? 'bg-rose-50 border-rose-500 text-rose-700'
            : isHovered
            ? 'bg-blue-100 border-blue-600 text-blue-900 scale-105 shadow-sm'
            : canTapPlace
            ? 'bg-blue-50/90 border-blue-500 text-blue-700 hover:bg-blue-100'
            : needsArcBridge
            ? 'bg-amber-50 border-amber-500 text-amber-800 ring-2 ring-amber-300/70 animate-pulse hover:bg-amber-100'
            : 'bg-white/90 border-slate-400 text-slate-500 hover:border-blue-400 hover:text-blue-700'
        }`}
      >
        {isHovered && dragState ? dragState.tile.label : placeholder}
      </motion.button>
    );
  };

  return (
    <div
      ref={containerRef}
      data-no-tap="true"
      className="w-full flex-1 min-h-0 flex flex-col justify-center gap-5 sm:gap-7 select-none"
    >
      {/* OPEN TOP-DOWN RAILWAY TRACK STAGE (Zero outer card/box!) */}
      <div className="relative w-full max-w-6xl mx-auto pl-6 sm:pl-8 pr-2">
        {/* Top Row: Book's Fixed ×3 Arc (1 kg → 3 kg) */}
        <div className="relative h-10 sm:h-11 w-full">
          <svg viewBox="0 0 980 42" className="w-full h-full overflow-visible">
            <path
              d={`M ${COL_CENTERS_X[0]} 38 Q ${(COL_CENTERS_X[0] + COL_CENTERS_X[1]) / 2} 2 ${COL_CENTERS_X[1]} 35`}
              fill="none"
              stroke="#E11D48"
              strokeWidth="2.8"
              strokeDasharray="6 5"
              strokeLinecap="round"
            />
            <polygon
              points={`${COL_CENTERS_X[1] + 2},38 ${COL_CENTERS_X[1] - 8},34 ${COL_CENTERS_X[1] - 2},26`}
              fill="#E11D48"
            />
            <text
              x={(COL_CENTERS_X[0] + COL_CENTERS_X[1]) / 2}
              y="15"
              textAnchor="middle"
              fontSize="17"
              fontWeight="800"
              fill="#BE123C"
            >
              × 3
            </text>
          </svg>
        </div>

        {/* Left Book Curved × 1000 Vertical Arrow (positioned cleanly left of 1 kg / 1,000 g) */}
        <div className="relative w-full">
          <svg
            viewBox="0 0 980 246"
            className="pointer-events-none absolute inset-0 w-full h-full overflow-visible z-20"
            aria-hidden="true"
          >
            <path
              d="M 28 28 Q -18 123 26 218"
              fill="none"
              stroke="#E11D48"
              strokeWidth="2.6"
              strokeDasharray="6 4"
              strokeLinecap="round"
            />
            <polygon points="30,222 18,217 26,209" fill="#E11D48" />
            <text
              x="-14"
              y="128"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="800"
              fill="#BE123C"
            >
              × 1,000
            </text>
          </svg>

          {/* 1. TOP RAIL WEIGHTS (kg side of the track) */}
          <div className="grid grid-cols-7 items-end pb-2">
            {TRACK_COLUMNS.map((col) => (
              <div key={`top-${col.colIdx}`} className="flex flex-col items-center justify-end min-h-[44px]">
                {col.topFixed ? (
                  <span className="text-lg sm:text-2xl lg:text-[26px] font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {col.topFixed}
                  </span>
                ) : col.topBlankId ? (
                  renderSlot(col.topBlankId, '___ kg')
                ) : null}
              </div>
            ))}
          </div>

          {/* 2. BIRD'S-EYE TOP-DOWN RAILWAY TRACK + ANIMATED TRAIN */}
          <div className="relative w-full h-[136px] sm:h-[158px]">
            <svg
              viewBox="0 0 980 144"
              className="w-full h-full overflow-visible"
              aria-label="Top-down railway track balancing kilograms on top rail and grams on bottom rail"
            >
              <defs>
                <linearGradient id="ballastFade" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0" />
                  <stop offset="4%" stopColor="#CBD5E1" stopOpacity="0.6" />
                  <stop offset="96%" stopColor="#CBD5E1" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="steelRail" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#94A3B8" />
                  <stop offset="45%" stopColor="#F8FAFC" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
                <linearGradient id="woodSleeper" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#78350F" />
                  <stop offset="50%" stopColor="#B45309" />
                  <stop offset="100%" stopColor="#78350F" />
                </linearGradient>
                <linearGradient id="trainBoiler" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E293B" />
                  <stop offset="42%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
                <linearGradient id="headlightCone" x1="0" y1="0.5" x2="1" y2="0.5">
                  <stop offset="0%" stopColor="#FDE047" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Soft open gravel ballast strip (no outer border/box!) */}
              <rect x="6" y="20" width="968" height="104" rx="14" fill="url(#ballastFade)" />
              {/* Crushed stone pebble texture along the rail bed */}
              {Array.from({ length: 44 }).map((_, i) => {
                const px = 28 + i * 21.8;
                const py = i % 2 === 0 ? 32 : 112;
                return <circle key={i} cx={px} cy={py} r="2.2" fill="#94A3B8" opacity="0.45" />;
              })}

              {/* Small decorative intermediate wooden sleepers between checkpoints */}
              {Array.from({ length: 6 }).map((_, segIdx) => {
                const startX = COL_CENTERS_X[segIdx];
                const nextCol = TRACK_COLUMNS[segIdx + 1];
                const nextBlank = nextCol.topBlankId ?? nextCol.botBlankId;
                const arcJoined = segIdx !== 0 || Boolean(filledSlots.arc);
                const segBuilt =
                  segIdx < furthestReadyCol ||
                  (arcJoined && (nextBlank ? Boolean(filledSlots[nextBlank]) : false));
                return [0.33, 0.67].map((t, k) => {
                  const sx = startX + t * 140 - 8;
                  return (
                    <rect
                      key={`sub-${segIdx}-${k}`}
                      x={sx}
                      y="26"
                      width="16"
                      height="92"
                      rx="3"
                      fill={segBuilt ? '#92400E' : '#CBD5E1'}
                      opacity={segBuilt ? 0.68 : 0.45}
                    />
                  );
                });
              })}

              {/* 7 Main Station Wooden Sleepers (aligned with 7 columns) */}
              {TRACK_COLUMNS.map((col, idx) => {
                const cx = COL_CENTERS_X[idx];
                const blankId = col.topBlankId ?? col.botBlankId;
                const isStationLocked = !blankId || Boolean(filledSlots[blankId]);
                const isStationWrong = Boolean(blankId && wrongFeedback?.slotId === blankId);
                const isStationHovered = Boolean(blankId && hoveredSlot === blankId);

                return (
                  <g
                    key={`sleeper-${idx}`}
                    transform={isStationWrong ? `rotate(5 ${cx} 72)` : undefined}
                  >
                    {/* Main timber cross-tie */}
                    <rect
                      x={cx - 12}
                      y="14"
                      width="24"
                      height="116"
                      rx="4"
                      fill={
                        isStationWrong
                          ? '#FCA5A5'
                          : isStationLocked
                          ? 'url(#woodSleeper)'
                          : isStationHovered
                          ? '#93C5FD'
                          : '#E2E8F0'
                      }
                      stroke={
                        isStationWrong
                          ? '#DC2626'
                          : isStationLocked
                          ? '#451A03'
                          : isStationHovered
                          ? '#2563EB'
                          : '#94A3B8'
                      }
                      strokeWidth={isStationLocked ? 2 : 1.8}
                      strokeDasharray={isStationLocked ? undefined : '5 3'}
                    />

                    {/* Vertical tick stem up to Top Label & down to Bottom Label */}
                    <line
                      x1={cx}
                      y1="2"
                      x2={cx}
                      y2="34"
                      stroke={isStationLocked ? '#0F172A' : '#64748B'}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <line
                      x1={cx}
                      y1="110"
                      x2={cx}
                      y2="142"
                      stroke={isStationLocked ? '#0F172A' : '#64748B'}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />

                    {/* Steel rail tie-plates & bolts where top/bottom rails cross the sleeper */}
                    {isStationLocked && (
                      <>
                        <rect x={cx - 8} y="32" width="16" height="12" rx="1.8" fill="#475569" />
                        <rect x={cx - 8} y="100" width="16" height="12" rx="1.8" fill="#475569" />
                        <circle cx={cx - 4.5} cy="38" r="1.5" fill="#E2E8F0" />
                        <circle cx={cx + 4.5} cy="38" r="1.5" fill="#E2E8F0" />
                        <circle cx={cx - 4.5} cy="106" r="1.5" fill="#E2E8F0" />
                        <circle cx={cx + 4.5} cy="106" r="1.5" fill="#E2E8F0" />
                      </>
                    )}
                  </g>
                );
              })}

              {/* TOP & BOTTOM PARALLEL STEEL RAILS */}
              {Array.from({ length: 6 }).map((_, segIdx) => {
                const x1 = COL_CENTERS_X[segIdx];
                const x2 = COL_CENTERS_X[segIdx + 1];
                const prevCol = TRACK_COLUMNS[segIdx];
                const nextCol = TRACK_COLUMNS[segIdx + 1];
                const prevBlank = prevCol.topBlankId ?? prevCol.botBlankId;
                const nextBlank = nextCol.topBlankId ?? nextCol.botBlankId;
                const arcJoined = segIdx !== 0 || Boolean(filledSlots.arc);
                const segReady =
                  arcJoined &&
                  (!prevBlank || Boolean(filledSlots[prevBlank])) &&
                  (!nextBlank || Boolean(filledSlots[nextBlank]));

                return (
                  <g key={`rails-${segIdx}`}>
                    {/* Top rail (kg) */}
                    {segReady ? (
                      <rect
                        x={x1}
                        y="34"
                        width={x2 - x1}
                        height="8"
                        fill="url(#steelRail)"
                        stroke="#1E293B"
                        strokeWidth="1"
                      />
                    ) : (
                      <line
                        x1={x1}
                        y1="38"
                        x2={x2}
                        y2="38"
                        stroke="#94A3B8"
                        strokeWidth="5"
                        strokeDasharray="10 8"
                      />
                    )}
                    {/* Bottom rail (g) */}
                    {segReady ? (
                      <rect
                        x={x1}
                        y="102"
                        width={x2 - x1}
                        height="8"
                        fill="url(#steelRail)"
                        stroke="#1E293B"
                        strokeWidth="1"
                      />
                    ) : (
                      <line
                        x1={x1}
                        y1="106"
                        x2={x2}
                        y2="106"
                        stroke="#94A3B8"
                        strokeWidth="5"
                        strokeDasharray="10 8"
                      />
                    )}
                  </g>
                );
              })}

              {/* End rail extensions */}
              <rect x="24" y="34" width="46" height="8" rx="2" fill="url(#steelRail)" stroke="#1E293B" strokeWidth="1" />
              <rect x="24" y="102" width="46" height="8" rx="2" fill="url(#steelRail)" stroke="#1E293B" strokeWidth="1" />
              <rect
                x="910"
                y="34"
                width="46"
                height="8"
                rx="2"
                fill={filledSlots.b30 ? 'url(#steelRail)' : '#CBD5E1'}
                stroke={filledSlots.b30 ? '#1E293B' : '#94A3B8'}
                strokeWidth="1"
              />
              <rect
                x="910"
                y="102"
                width="46"
                height="8"
                rx="2"
                fill={filledSlots.b30 ? 'url(#steelRail)' : '#CBD5E1'}
                stroke={filledSlots.b30 ? '#1E293B' : '#94A3B8'}
                strokeWidth="1"
              />

              {/* TOP-DOWN EXPRESS TRAIN (Engine + Weight-Balanced Tender riding center between rails) */}
              <motion.g
                animate={{
                  x: trainTargetX,
                  rotate: isShaking ? [0, -3.5, 3.5, -2.5, 0] : 0,
                }}
                transition={{
                  x: { type: 'spring', stiffness: 75, damping: 16 },
                  rotate: { duration: 0.35 },
                }}
                style={{ originX: '0px', originY: '72px' }}
              >
                {/* Warm headlight beam projecting ahead */}
                <polygon points="38,62 124,40 124,104 38,82" fill="url(#headlightCone)" />

                {/* Left & Right Rail Wheels peeking from under chassis */}
                {[-38, -22, -4, 16, 30].map((wx, wi) => (
                  <g key={wi}>
                    <rect x={wx - 4.5} y="35" width="9" height="4.5" rx="1" fill="#0F172A" />
                    <rect x={wx - 4.5} y="104.5" width="9" height="4.5" rx="1" fill="#0F172A" />
                  </g>
                ))}

                {/* Coupled Coal / Weight Wagon behind engine */}
                <rect x="-50" y="48" width="30" height="48" rx="5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
                <rect x="-44" y="54" width="18" height="36" rx="3" fill="#0F172A" />
                <rect x="-46" y="50" width="22" height="4" rx="1" fill="#FACC15" />
                <rect x="-46" y="90" width="22" height="4" rx="1" fill="#FACC15" />
                {/* Coupling bar */}
                <rect x="-20" y="69" width="8" height="6" rx="1" fill="#475569" />

                {/* Locomotive Cab Roof (Crimson & Gold Trim) */}
                <rect x="-13" y="43" width="24" height="58" rx="4.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
                <rect x="-7" y="49" width="13" height="46" rx="2.5" fill="#EF4444" />
                <rect x="-4" y="63" width="6.5" height="18" rx="2" fill="#FDE047" opacity="0.88" />

                {/* Main Cylindrical Steam Boiler (Top-Down) */}
                <rect x="9" y="49" width="31" height="46" rx="9" fill="url(#trainBoiler)" stroke="#0F172A" strokeWidth="2" />
                {/* Boiler Brass Bands */}
                <line x1="18" y1="49" x2="18" y2="95" stroke="#F59E0B" strokeWidth="2.2" />
                <line x1="29" y1="49" x2="29" y2="95" stroke="#F59E0B" strokeWidth="2.2" />
                {/* Brass Steam Dome */}
                <circle cx="21.5" cy="72" r="6.2" fill="#FBBF24" stroke="#92400E" strokeWidth="1.6" />
                {/* Smokestack Chimney + Gentle Steam Puff */}
                <circle cx="34" cy="72" r="5" fill="#0F172A" stroke="#64748B" strokeWidth="1.6" />
                <motion.circle
                  cx="32"
                  cy="72"
                  r="4.5"
                  fill="#FFFFFF"
                  animate={{ cx: [32, 12, -8], cy: [72, 66, 74], opacity: [0.78, 0.4, 0], r: [4.5, 8, 12] }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: 'easeOut' }}
                />

                {/* Front Nose / Buffer Cowcatcher */}
                <path d="M39 55 L48 64 L48 80 L39 89 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="1.8" />
                {/* Headlight Lens */}
                <circle cx="44" cy="72" r="3.4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.2" />
              </motion.g>
            </svg>
          </div>

          {/* 3. BOTTOM RAIL WEIGHTS (g side of the track) */}
          <div className="grid grid-cols-7 items-start pt-2">
            {TRACK_COLUMNS.map((col) => (
              <div key={`bot-${col.colIdx}`} className="flex flex-col items-center justify-start min-h-[44px]">
                {col.botFixed ? (
                  <span className="text-lg sm:text-2xl lg:text-[26px] font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {col.botFixed}
                  </span>
                ) : col.botBlankId ? (
                  renderSlot(col.botBlankId, '___ g')
                ) : null}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Row: Book's Blank ×___ Multiplier Arc (1,000 g → 3,000 g) */}
        <div className="relative h-14 sm:h-16 w-full mt-1">
          <svg viewBox="0 0 980 56" className="w-full h-full overflow-visible pointer-events-none">
            <path
              d={`M ${COL_CENTERS_X[0]} 4 Q ${(COL_CENTERS_X[0] + COL_CENTERS_X[1]) / 2} 48 ${COL_CENTERS_X[1]} 7`}
              fill="none"
              stroke="#E11D48"
              strokeWidth="2.8"
              strokeDasharray="6 5"
              strokeLinecap="round"
            />
            <polygon
              points={`${COL_CENTERS_X[1] + 2},4 ${COL_CENTERS_X[1] - 8},7 ${COL_CENTERS_X[1] - 2},15`}
              fill="#E11D48"
            />
          </svg>
          <div
            style={{
              left: `${((COL_CENTERS_X[0] + COL_CENTERS_X[1]) / 2 / 980) * 100}%`,
              top: '18px',
              transform: 'translateX(-50%)',
            }}
            className="absolute"
          >
            {renderSlot('arc', '× ___')}
          </div>
        </div>
      </div>

      {/* DRAG-AND-DROP OPTION TRAY (Open single-row friendly tray at bottom) */}
      <div className="w-full max-w-6xl mx-auto pt-1 pb-1">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {TRACK_TILES.map((tile) => {
            const isUsed = placedLabelsSet.has(tile.label);
            const isBeingDragged = dragState?.tile.id === tile.id && dragState.moved;
            const isSelected = selectedTile?.id === tile.id;

            const kindAccent =
              tile.kind === 'mult'
                ? 'border-rose-300 bg-rose-50/75 text-rose-900 hover:border-rose-500'
                : tile.kind === 'kg'
                ? 'border-amber-300 bg-amber-50/75 text-slate-900 hover:border-amber-500'
                : 'border-sky-300 bg-sky-50/75 text-slate-900 hover:border-sky-500';

            return (
              <button
                key={tile.id}
                type="button"
                disabled={isUsed}
                onPointerDown={(e) => {
                  if (isUsed) return;
                  e.preventDefault();
                  setDragState({
                    tile,
                    x: e.clientX,
                    y: e.clientY,
                    startX: e.clientX,
                    startY: e.clientY,
                    moved: false,
                  });
                }}
                className={`touch-none min-h-[42px] px-3 sm:px-3.5 py-2 rounded-xl border-2 font-bold text-sm sm:text-base tabular-nums whitespace-nowrap inline-flex items-center gap-1.5 transition-all ${
                  isUsed
                    ? 'border-slate-200 bg-slate-100 text-slate-400 opacity-45 cursor-default line-through'
                    : isBeingDragged
                    ? 'opacity-30 scale-95 border-blue-400 bg-blue-50 cursor-grabbing'
                    : isSelected
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm cursor-grab scale-105'
                    : `${kindAccent} cursor-grab active:cursor-grabbing shadow-xs`
                }`}
              >
                {!isUsed && (
                  <GripVertical
                    size={14}
                    className={isSelected ? 'text-blue-100 shrink-0' : 'text-slate-400 shrink-0'}
                  />
                )}
                <span>{tile.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FLOATING DRAGGED TILE UNDER CURSOR / FINGER */}
      {dragState && dragState.moved && (
        <div
          style={{
            left: dragState.x,
            top: dragState.y,
            transform: 'translate(-50%, -55%) rotate(-2deg)',
          }}
          className="fixed z-50 pointer-events-none px-4 py-2.5 rounded-xl border-2 border-blue-600 bg-white text-slate-900 font-bold text-lg tabular-nums shadow-lg whitespace-nowrap inline-flex items-center gap-1.5"
        >
          <GripVertical size={15} className="text-blue-500" />
          <span>{dragState.tile.label}</span>
        </div>
      )}
    </div>
  );
};
