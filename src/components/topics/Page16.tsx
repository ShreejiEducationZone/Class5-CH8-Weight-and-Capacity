import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Equal,
  Eye,
  Lightbulb,
  Plus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { Mascot3D } from '../mascot/Mascot3D';
import { type JarSize } from '../3d/Capacity3D';
import { ActionButton } from '../ui/ActionButton';
import { IntroHero } from '../ui/IntroHero';
import { LessonTopBar, PdfStageLabel } from '../ui/SlideNav';

type Page16Stage = 'intro' | 'play' | 'complete';

interface ContainerGroup {
  id: string;
  label: string;
  jars: JarSize[];
  targetL: number;
  targetMl: number;
  answer: string;
  options: string[];
  clue: string;
  explanation: string;
  isBonus?: boolean;
}

const GROUPS: ContainerGroup[] = [
  {
    id: 'tl',
    label: 'Set 1',
    jars: ['1l', '500ml', '100ml'],
    targetL: 1,
    targetMl: 600,
    answer: '1 L 600 ml',
    options: ['1 L 600 ml', '1 L 500 ml', '2 L 100 ml', '600 ml'],
    clue: 'Count the 1 L jars first, then add the ml jars together.',
    explanation: '1 L + 500 ml + 100 ml = 1 L 600 ml.',
  },
  {
    id: 'tr',
    label: 'Set 2',
    jars: ['1l', '500ml'],
    targetL: 1,
    targetMl: 500,
    answer: '1 L 500 ml',
    options: ['501 ml', '1 L 500 ml', '2 L 500 ml', '1 L 50 ml'],
    clue: 'Keep the litre jar and the millilitre jar separate in L and ml.',
    explanation: '1 L jar + 500 ml jar = 1 L 500 ml.',
  },
  {
    id: 'bl',
    label: 'Set 3',
    jars: ['100ml', '100ml', '500ml'],
    targetL: 0,
    targetMl: 700,
    answer: '700 ml',
    options: ['1 L 200 ml', '600 ml', '700 ml', '2 L 500 ml'],
    clue: 'All jars are under 1 L — add all the ml values together.',
    explanation: '100 ml + 100 ml + 500 ml = 700 ml.',
  },
  {
    id: 'br',
    label: 'Set 4',
    jars: ['1l', '1l', '100ml'],
    targetL: 2,
    targetMl: 100,
    answer: '2 L 100 ml',
    options: ['1 L 200 ml', '3 L', '2 L 10 ml', '2 L 100 ml'],
    clue: 'Count how many 1 L jars there are, then put the ml jar after it.',
    explanation: '1 L + 1 L + 100 ml = 2 L 100 ml.',
  },
  {
    id: 'b1',
    label: 'Set 5',
    jars: ['500ml', '500ml', '100ml'],
    targetL: 1,
    targetMl: 100,
    answer: '1 L 100 ml',
    options: ['1 L 100 ml', '1 L', '600 ml', '2 L 100 ml'],
    clue: 'Bundle the two 500 ml jars into 1 L first, then add the remaining 100 ml jar.',
    explanation: '500 ml + 500 ml = 1,000 ml (1 L), plus 100 ml = 1 L 100 ml.',
    isBonus: true,
  },
  {
    id: 'b2',
    label: 'Set 6',
    jars: ['1l', '500ml', '500ml', '100ml'],
    targetL: 2,
    targetMl: 100,
    answer: '2 L 100 ml',
    options: ['1 L 600 ml', '2 L 100 ml', '2 L 500 ml', '3 L 100 ml'],
    clue: 'Group the 1 L jar with the two 500 ml jars (which make another 1 L), then add 100 ml.',
    explanation: '1 L + (500 ml + 500 ml = 1 L) + 100 ml = 2 L 100 ml.',
    isBonus: true,
  },
  {
    id: 'b3',
    label: 'Set 7',
    jars: ['500ml', '100ml', '100ml', '100ml'],
    targetL: 0,
    targetMl: 800,
    answer: '800 ml',
    options: ['1 L 300 ml', '700 ml', '800 ml', '1 L 800 ml'],
    clue: 'Start from 500 ml and count up by 100 ml for each small jar.',
    explanation: '500 ml + 100 ml + 100 ml + 100 ml = 800 ml.',
    isBonus: true,
  },
  {
    id: 'b4',
    label: 'Set 8',
    jars: ['1l', '1l', '500ml'],
    targetL: 2,
    targetMl: 500,
    answer: '2 L 500 ml',
    options: ['1 L 500 ml', '3 L', '2 L 50 ml', '2 L 500 ml'],
    clue: 'Count the 1 L jars together, then include the 500 ml jar.',
    explanation: '1 L + 1 L + 500 ml = 2 L 500 ml.',
    isBonus: true,
  },
];

const JAR_CONFIG: Record<
  JarSize,
  { label: string; sub: string; widthCls: string; heightCls: string; ticks: number }
> = {
  '1l': {
    label: '1 L',
    sub: '1,000 ml',
    widthCls: 'w-24 sm:w-28',
    heightCls: 'h-44 sm:h-52',
    ticks: 5,
  },
  '500ml': {
    label: '500 ml',
    sub: 'Half litre',
    widthCls: 'w-20 sm:w-24',
    heightCls: 'h-32 sm:h-38',
    ticks: 4,
  },
  '100ml': {
    label: '100 ml',
    sub: 'Small jar',
    widthCls: 'w-14 sm:w-16',
    heightCls: 'h-20 sm:h-24',
    ticks: 2,
  },
};

const GraduatedJar2D: React.FC<{
  size: JarSize;
  highlighted?: boolean;
  onClick?: () => void;
}> = ({ size, highlighted = false, onClick }) => {
  const cfg = JAR_CONFIG[size];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 rounded-2xl p-2 transition-colors ${
        onClick ? 'cursor-pointer hover:bg-blue-50/60' : 'cursor-default'
      } ${highlighted ? 'bg-blue-50 ring-2 ring-blue-500' : ''}`}
    >
      <div className="flex items-end justify-center h-44 sm:h-52">
        <svg
          viewBox="0 0 100 170"
          preserveAspectRatio="none"
          className={`${cfg.widthCls} ${cfg.heightCls} overflow-visible`}
          aria-label={`${cfg.label} measuring jar`}
        >
          {/* Base shadow */}
          <ellipse cx="50" cy="164" rx="34" ry="5" fill="#CBD5E1" opacity="0.65" />
          {/* Spout lip */}
          <path
            d="M12 18 Q18 14 24 18 L76 18 Q84 14 88 18 L82 152 Q82 160 72 160 L28 160 Q18 160 18 152 Z"
            fill="#E0F2FE"
            stroke="#334155"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Blue water inside */}
          <path
            d="M20 40 L80 40 L79 151 Q79 157 71 157 L29 157 Q21 157 21 151 Z"
            fill="#38BDF8"
            opacity="0.88"
          />
          <ellipse cx="50" cy="40" rx="30" ry="4.5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          {/* Graduated ticks */}
          {Array.from({ length: cfg.ticks }).map((_, idx) => {
            const y = 144 - ((idx + 1) / (cfg.ticks + 1)) * 96;
            return (
              <line
                key={idx}
                x1="22"
                y1={y}
                x2={idx === cfg.ticks - 1 ? 48 : 36}
                y2={y}
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.55"
              />
            );
          })}
          {/* Gloss */}
          <line
            x1="29"
            y1="48"
            x2="29"
            y2="146"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      </div>
      <span className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
        {cfg.label}
      </span>
    </button>
  );
};

export const Page16: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page16Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [gIdx, setGIdx] = useState<number>(0);
  const [selectedOptByGroup, setSelectedOptByGroup] = useState<Record<number, string | null>>({});
  const [groupDone, setGroupDone] = useState<Record<number, boolean>>({});
  const [wrongMsg, setWrongMsg] = useState<string>('');
  const [showClue, setShowClue] = useState<boolean>(false);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const wonAtRef = useRef<number>(0);

  useEffect(() => {
    setMascotVisible(false);
    stopTimer();
    return () => {
      stopTimer();
      setMascotVisible(true);
    };
  }, [setMascotVisible, stopTimer]);

  const current = GROUPS[gIdx];
  const verified = Boolean(groupDone[gIdx]);
  const selectedOpt = selectedOptByGroup[gIdx] ?? null;

  const openGroup = useCallback(
    (idx: number) => {
      setGIdx(idx);
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentGroup = useCallback(() => {
    setGroupDone((p) => {
      const next = { ...p };
      delete next[gIdx];
      return next;
    });
    setSelectedOptByGroup((p) => ({ ...p, [gIdx]: null }));
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, [gIdx]);

  const resetAllPage16 = useCallback(() => {
    setGIdx(0);
    setGroupDone({});
    setSelectedOptByGroup({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...GROUPS.map((g, i) => ({
      key: g.id,
      label: 2 + i,
      title: g.isBonus ? `Bonus ${i - 3} · ${g.label}` : `Q3 · ${g.label}`,
      isBonus: g.isBonus,
      isDone: Boolean(groupDone[i]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    openGroup(slideIdx - 1);
    setStage('play');
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setShowAnswer(true);
      setSelectedOptByGroup((p) => ({ ...p, [gIdx]: current.answer }));
      setGroupDone((p) => ({ ...p, [gIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, gIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-16');
  }, [stage, markCompleted]);

  const handleSelectOption = (opt: string) => {
    if (verified) return;
    setSelectedOptByGroup((p) => ({ ...p, [gIdx]: opt }));
    if (opt === current.answer) {
      setWrongMsg('');
      setGroupDone((p) => ({ ...p, [gIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setWrongMsg(`Not "${opt}". ${current.clue}`);
    }
  };

  const handleNext = useCallback(() => {
    if (!verified) return;
    if (gIdx < GROUPS.length - 1) openGroup(gIdx + 1);
    else setStage('complete');
  }, [verified, gIdx, openGroup]);

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'play' && verified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleNext();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('play');
      else if (stage === 'play') {
        if (gIdx > 0) openGroup(gIdx - 1);
        else setStage('intro');
      } else if (stage === 'intro') prevTopic();
    }
  );

  return (
    <div
      onClick={handleRootTap}
      className="w-full h-full flex flex-col overflow-hidden select-none px-6 sm:px-10 py-4 sm:py-5"
    >
      <AnimatePresence mode="wait">
        {stage === 'intro' && (
          <motion.div
            key="intro-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="shrink-0">
              <LessonTopBar
                left={<PdfStageLabel section="Big to Small, Small to Big" point="Intro" detail="Measuring Jars" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage16();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />
            </div>
            <IntroHero
              title={
                <>
                  Measuring Jars: <span className="text-blue-600">Total Capacity</span>
                </>
              }
              description="Look at the 1 L, 500 ml, and 100 ml measuring jars in each set and find their combined capacity."
              ctaLabel="Start Jar Sets"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p16-${gIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="Big to Small, Small to Big"
                    point={current.isBonus ? undefined : `Q3 · ${current.label}`}
                    isBonus={current.isBonus}
                    bonusNumber={current.isBonus ? gIdx - 3 : undefined}
                    detail={current.isBonus ? `${current.label} · Extra Practice` : undefined}
                  />
                }
                slides={allSlides}
                activeIndex={1 + gIdx}
                onSelectSlide={jumpToSlide}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => setShowClue((c) => !c)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors ${
                        showClue
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Lightbulb size={15} className="text-amber-500" />
                      <span>Clue</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAnswer((a) => !a)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors ${
                        showAnswer
                          ? 'bg-blue-50 border-blue-300 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Eye size={15} className="text-blue-600" />
                      <span>Answer</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetCurrentGroup}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[1.85rem] font-bold text-slate-900 tracking-tight leading-snug">
                Look at the measuring jars shown and find their total capacity:
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {current.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{current.answer}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Full-Width Stage: Large Visual Measuring Jars + = Total + 4 Options */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-3 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              {/* Measuring Jars Equation Row */}
              <div className="flex-1 min-h-0 flex items-center justify-center gap-2 sm:gap-5 flex-wrap">
                {current.jars.map((jar, idx) => (
                  <React.Fragment key={`${jar}-${idx}`}>
                    <GraduatedJar2D size={jar} />
                    {idx < current.jars.length - 1 && (
                      <Plus size={28} className="text-slate-400 shrink-0 mb-8" />
                    )}
                  </React.Fragment>
                ))}

                <Equal size={30} className="text-slate-500 shrink-0 mb-8" />

                {/* Combined Collecting Measuring Jug */}
                <div className="flex flex-col items-center gap-1.5 shrink-0">
                  <div className="flex items-end justify-center h-44 sm:h-52">
                    <svg
                      viewBox="0 0 120 170"
                      className="w-32 sm:w-36 h-44 sm:h-52 overflow-visible"
                      aria-label="Combined total capacity jug"
                    >
                      <ellipse cx="60" cy="164" rx="44" ry="5" fill="#CBD5E1" opacity="0.65" />
                      <path
                        d="M12 16 Q20 12 26 16 L94 16 Q102 12 108 16 L100 152 Q100 160 88 160 L32 160 Q20 160 20 152 Z"
                        fill={verified ? '#ECFDF5' : wrongMsg && selectedOpt ? '#FFF1F2' : '#EFF6FF'}
                        stroke={verified ? '#059669' : wrongMsg && selectedOpt ? '#E11D48' : '#2563EB'}
                        strokeWidth="3.2"
                        strokeLinejoin="round"
                      />
                      {verified && (
                        <motion.path
                          d="M22 44 L98 44 L97 151 Q97 157 87 157 L33 157 Q23 157 23 151 Z"
                          fill="#34D399"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.85 }}
                          transition={{ duration: 0.3 }}
                        />
                      )}
                      {verified && (
                        <ellipse
                          cx="60"
                          cy="44"
                          rx="38"
                          ry="5"
                          fill="#A7F3D0"
                          stroke="#059669"
                          strokeWidth="2"
                        />
                      )}
                      <text
                        x="60"
                        y="108"
                        textAnchor="middle"
                        className={`font-bold tabular-nums ${
                          verified
                            ? 'fill-emerald-950'
                            : wrongMsg && selectedOpt
                            ? 'fill-rose-700'
                            : 'fill-blue-700'
                        }`}
                        style={{ fontSize: '34px' }}
                      >
                        {verified ? '✓' : '?'}
                      </text>
                    </svg>
                  </div>
                  <span
                    className={`text-lg sm:text-xl font-bold tabular-nums whitespace-nowrap ${
                      verified ? 'text-emerald-700' : 'text-slate-600'
                    }`}
                  >
                    {verified ? current.answer : 'Total'}
                  </span>
                </div>
              </div>

              {/* 4 Large Selectable Option Buttons */}
              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {current.options.map((opt) => {
                  const selected = selectedOpt === opt;
                  const isRight = verified && opt === current.answer;
                  const wrongPick = !verified && selected && !!wrongMsg;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={verified}
                      onClick={() => handleSelectOption(opt)}
                      className={`py-4 px-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                        isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                          : wrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Action Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {wrongMsg && !verified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{wrongMsg}</span>
                  </div>
                ) : verified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {current.explanation}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Add the capacities of all jars shown, then choose the total below.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={!verified} onClick={handleNext}>
                {gIdx < GROUPS.length - 1 ? 'Next Jar Set' : 'Finish'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="flex-1 min-h-0 flex flex-col items-center justify-center text-center max-w-3xl mx-auto"
          >
            <div className="mb-3">
              <Mascot3D mood="dance" width={118} height={126} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2">
              Measuring Jars <span className="text-emerald-600">Mastered!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              You added 1 L, 500 ml, and 100 ml measuring jars across all 8 sets.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-200 mb-7 overflow-hidden">
              {GROUPS.slice(0, 4).map((g) => (
                <div key={g.id} className="p-4 flex flex-col items-center">
                  <span className="text-sm font-medium text-slate-500">{g.label}</span>
                  <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">
                    {g.answer}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage16();
                  setIntroVisited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Khayal Chacha&apos;s Milk Delivery
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
