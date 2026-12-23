import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { Mascot3D } from '../mascot/Mascot3D';
import { ActionButton } from '../ui/ActionButton';
import { IntroHero } from '../ui/IntroHero';
import { LessonTopBar, PdfStageLabel } from '../ui/SlideNav';
import { SpringScale3D } from '../3d/SpringScale3D';

type Page2Stage = 'intro' | 'warmup' | 'play' | 'complete';

interface ScaleChallenge {
  id: string;
  label: string;
  maxKg: number;
  stepG: number;
  targetGrams: number;
  clue: string;
  explanation: string;
  isBonus?: boolean;
}

const SCALES: ScaleChallenge[] = [
  {
    id: 'a',
    label: 'a',
    maxKg: 4,
    stepG: 100,
    targetGrams: 600,
    clue: 'Between 0 and 1 kg there are 10 equal spaces, so 1 small tick = 100 g. Find the 500 g medium mark and count clockwise to the needle.',
    explanation: 'The needle sits 1 tick past 500 g between 0 and 1 kg: 500 + 100 = 600 g.',
  },
  {
    id: 'b',
    label: 'b',
    maxKg: 2,
    stepG: 100,
    targetGrams: 1800,
    clue: 'Between 1 kg and 2 kg each small tick is 100 g. Count clockwise from 1 kg (or backward from 2 kg) to reach the needle.',
    explanation: 'After 1 kg, the needle is 8 ticks (800 g) further — 1 kg 800 g.',
  },
  {
    id: 'c',
    label: 'c',
    maxKg: 6,
    stepG: 100,
    targetGrams: 2500,
    clue: 'Each big number marks 1 kg, and the blue medium tick is halfway between two whole kg numbers.',
    explanation: 'The needle points directly halfway between 2 kg and 3 kg: 2 kg 500 g.',
  },
  {
    id: 'd',
    label: 'd',
    maxKg: 4,
    stepG: 100,
    targetGrams: 2600,
    clue: 'Look between 2 kg and 3 kg: locate the 2 kg 500 g medium mark first, then count 100 g ticks clockwise to the needle.',
    explanation: 'It points 1 tick (100 g) past 2 kg 500 g: 2 kg 600 g.',
  },
  {
    id: 'e',
    label: 'e',
    maxKg: 1,
    stepG: 50,
    targetGrams: 150,
    clue: 'From 0 to 250 g there are 5 equal spaces, so each small tick = 50 g. Count the small ticks clockwise from 0.',
    explanation: '3 ticks of 50 g from 0 reaches 150 g.',
  },
  {
    id: 'f',
    label: 'f',
    maxKg: 1,
    stepG: 50,
    targetGrams: 650,
    clue: 'Start at 500 g (bottom) and count clockwise in 50 g steps toward 750 g.',
    explanation: '3 ticks of 50 g past 500 g reaches 650 g.',
  },
  {
    id: 'g',
    label: '7',
    maxKg: 4,
    stepG: 100,
    targetGrams: 3400,
    clue: 'Look between 3 kg on the left and 4 kg at the top. Each small tick adds 100 g clockwise.',
    explanation: '3 kg plus 4 ticks of 100 g = 3 kg 400 g.',
    isBonus: true,
  },
  {
    id: 'h',
    label: '8',
    maxKg: 1,
    stepG: 50,
    targetGrams: 900,
    clue: 'Start at 750 g on the left; each small tick clockwise adds 50 g toward 1 kg at the top.',
    explanation: '3 steps of 50 g past 750 g = 900 g.',
    isBonus: true,
  },
  {
    id: 'i',
    label: '9',
    maxKg: 6,
    stepG: 100,
    targetGrams: 4800,
    clue: 'Look between 4 kg and 5 kg: each small tick is 100 g. Count forward from 4 kg 500 g or backward from 5 kg.',
    explanation: '200 g before 5 kg is 4 kg 800 g.',
    isBonus: true,
  },
  {
    id: 'j',
    label: '10',
    maxKg: 2,
    stepG: 100,
    targetGrams: 400,
    clue: 'Between 0 and 1 kg each small tick is 100 g. Count the small ticks clockwise from 0 to the needle.',
    explanation: '4 ticks of 100 g from 0 = 400 g.',
    isBonus: true,
  },
];

function fmtKgG(g: number): string {
  const kg = Math.floor(g / 1000);
  const rem = g % 1000;
  if (kg === 0) return `${rem} g`;
  if (rem === 0) return `${kg} kg`;
  return `${kg} kg ${rem} g`;
}

export const Page2: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page2Stage>('intro');
  const [warmupMaxKg, setWarmupMaxKg] = useState<number>(4);
  const [warmupGrams, setWarmupGrams] = useState<number>(500);
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [warmupVisited, setWarmupVisited] = useState<boolean>(false);

  // Strict 1-by-1 Tick Calibration state
  const [scaleIdx, setScaleIdx] = useState<number>(0);
  const [solvedScales, setSolvedScales] = useState<Record<number, boolean>>({});
  const [userGramsByScale, setUserGramsByScale] = useState<Record<number, number>>({});
  const [userGrams, setUserGrams] = useState<number>(0);
  const [isSolved, setIsSolved] = useState<boolean>(false);
  const [wrongMsg, setWrongMsg] = useState<string>('');
  const [showTicks, setShowTicks] = useState<boolean>(false);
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

  const current = SCALES[scaleIdx];

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: 'Intro: Read the Dial Scales',
      isDone: introVisited,
    },
    {
      key: 'warmup',
      label: 2,
      title: 'Scale Explorer: How 0 & Ticks Work',
      isDone: warmupVisited,
    },
    ...SCALES.map((s, idx) => ({
      key: s.id,
      label: idx + 3,
      title: s.isBonus ? `Bonus ${idx - 5} (${s.maxKg} kg)` : `Let Us Do · Scale (${s.label})`,
      isBonus: s.isBonus,
      isDone: Boolean(solvedScales[idx]),
    })),
  ];

  const selectScale = (idx: number, clearAll = false) => {
    setScaleIdx(idx);
    if (clearAll) {
      setSolvedScales({});
      setUserGramsByScale({});
      setUserGrams(0);
      setIsSolved(false);
    } else {
      const targetScale = SCALES[idx];
      const alreadyDone = Boolean(solvedScales[idx]);
      setIsSolved(alreadyDone);
      setUserGrams(alreadyDone ? targetScale.targetGrams : (userGramsByScale[idx] ?? 0));
    }
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const jumpToSlide = (slideIdx: number) => {
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    if (slideIdx === 1) {
      setIntroVisited(true);
      setStage('warmup');
      return;
    }

    setIntroVisited(true);
    setWarmupVisited(true);
    const nextScaleIdx = Math.min(SCALES.length - 1, slideIdx - 2);
    selectScale(nextScaleIdx);
    setStage('play');
  };

  const resetCurrentScale = () => {
    setUserGrams(0);
    setIsSolved(false);
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
    setUserGramsByScale((prev) => {
      const next = { ...prev };
      delete next[scaleIdx];
      return next;
    });
    setSolvedScales((prev) => {
      if (!prev[scaleIdx]) return prev;
      const next = { ...prev };
      delete next[scaleIdx];
      return next;
    });
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setUserGrams(current.targetGrams);
      setIsSolved(true);
      setSolvedScales((p) => ({ ...p, [scaleIdx]: true }));
      setWrongMsg('');
      setShowAnswer(true);
    }
  }, [revealAnswers, stage, current, scaleIdx]);

  useEffect(() => {
    if (stage === 'complete') {
      markCompleted('page-2');
    }
  }, [stage, markCompleted]);

  const adjustUserGrams = (delta: number) => {
    if (isSolved) return;
    setWrongMsg('');
    const maxG = current.maxKg * 1000;
    setUserGrams((prev) => {
      const nextVal = Math.max(0, Math.min(maxG, prev + delta));
      setUserGramsByScale((map) => ({ ...map, [scaleIdx]: nextVal }));
      return nextVal;
    });
  };

  const handleCheckOrNext = () => {
    if (isSolved) {
      if (scaleIdx < SCALES.length - 1) jumpToSlide(scaleIdx + 3);
      else setStage('complete');
      return;
    }

    if (userGrams === current.targetGrams) {
      setWrongMsg('');
      setIsSolved(true);
      setSolvedScales((p) => ({ ...p, [scaleIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      const diff = userGrams - current.targetGrams;
      setWrongMsg(
        `Your blue needle is at ${fmtKgG(userGrams)}, which is ${
          diff < 0 ? 'lighter' : 'heavier'
        } than the red needle. Count the marks from the nearest kg carefully.`
      );
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'warmup') jumpToSlide(2);
      else if (stage === 'play' && isSolved) {
        if (Date.now() - wonAtRef.current < 800) return;
        if (scaleIdx < SCALES.length - 1) jumpToSlide(scaleIdx + 3);
        else setStage('complete');
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(SCALES.length + 1);
      else if (stage === 'play') {
        if (scaleIdx > 0) jumpToSlide(scaleIdx + 1);
        else jumpToSlide(1);
      } else if (stage === 'warmup') jumpToSlide(0);
      else if (stage === 'intro') prevTopic();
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
                left={
                  <PdfStageLabel
                    section="Let Us Do"
                    point="Intro"
                    detail="Dial Scales"
                  />
                }
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      setWarmupVisited(false);
                      setWarmupMaxKg(4);
                      setWarmupGrams(500);
                      selectScale(0, true);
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
                  Let Us Do: <span className="text-blue-600">Read the Dial Scales</span>
                </>
              }
              description={
                <>
                  Every weighing dial has its own limit and tick size. Test how the{' '}
                  <strong className="text-slate-900">0 mark</strong> and ticks work in 3D, then match all 10 dial readings.
                </>
              }
              ctaLabel="Explore 3D Dial Scale"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'warmup' && (
          <motion.div
            key="warmup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="shrink-0 flex flex-col gap-2">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="Let Us Do"
                    point="Scale Explorer"
                    detail="How 0 & Ticks Work"
                  />
                }
                slides={allSlides}
                activeIndex={1}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setWarmupMaxKg(4);
                      setWarmupGrams(500);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Slide weight on a 0–{warmupMaxKg} kg dial scale
              </h2>
            </div>

            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <SpringScale3D maxKg={warmupMaxKg} targetGrams={warmupGrams} showGuide />
              </div>

              <div className="w-full lg:w-[410px] shrink-0 flex flex-col gap-5" data-no-tap="true">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 4, 6].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setWarmupMaxKg(m);
                        setWarmupGrams(m === 1 ? 250 : 500);
                      }}
                      className={`px-2.5 py-2 rounded-xl border text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        warmupMaxKg === m
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      0–{m} kg
                    </button>
                  ))}
                </div>

                <div>
                  <div className="text-base font-medium text-slate-500">Current hanging weight</div>
                  <div className="text-4xl sm:text-5xl font-bold text-blue-600 tabular-nums mt-1">
                    {fmtKgG(warmupGrams)}
                    <span className="text-lg font-medium text-slate-500 ml-2">
                      ({warmupGrams.toLocaleString()} g)
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-base font-semibold text-slate-700 mb-2">
                    <span>0 g</span>
                    <span className="text-slate-500">
                      1 tick = {warmupMaxKg === 1 ? '50 g' : '100 g'}
                    </span>
                    <span>{warmupMaxKg} kg (= 0 mark)</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={warmupMaxKg * 1000}
                    step={warmupMaxKg === 1 ? 50 : 100}
                    value={warmupGrams}
                    onChange={(e) => setWarmupGrams(Number(e.target.value))}
                    aria-label="Test scale weight in grams"
                    className="w-full accent-blue-600 cursor-pointer h-2.5"
                  />
                </div>

                <div className="pt-4 border-t border-slate-200 text-lg text-slate-600 leading-relaxed">
                  Notice how <strong className="text-rose-600">0</strong> and{' '}
                  <strong className="text-slate-900">{warmupMaxKg} kg</strong> share the top mark. On a{' '}
                  <strong>0–1 kg</strong> dial each tick is <strong>50 g</strong>; on{' '}
                  <strong>2, 4, or 6 kg</strong> dials each tick is <strong>100 g</strong>.
                </div>
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <span className="text-lg sm:text-xl font-medium text-slate-600">
                Slide all the way to {warmupMaxKg} kg to see a full turn, then begin reading the scales.
              </span>
              <ActionButton size="md" onClick={() => jumpToSlide(2)}>
                Read Scales (a–f)
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key="play"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-col gap-2">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="Let Us Do"
                    point={current.isBonus ? undefined : `Scale (${current.label})`}
                    isBonus={current.isBonus}
                    bonusNumber={current.isBonus ? scaleIdx - 5 : undefined}
                    detail={`0 to ${current.maxKg} kg Dial`}
                  />
                }
                slides={allSlides}
                activeIndex={scaleIdx + 2}
                onSelectSlide={jumpToSlide}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => setShowTicks((t) => !t)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors ${
                        showTicks
                          ? 'bg-blue-50 border-blue-300 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <SlidersHorizontal size={14} />
                      <span>{showTicks ? 'Hide Guide' : 'Tick Guide'}</span>
                    </button>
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
                      onClick={resetCurrentScale}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Read the weight shown on{' '}
                {current.isBonus ? `Bonus Dial ${scaleIdx - 5}` : `weighing scale (${current.label})`} — align the blue needle to match it
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {current.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{fmtKgG(current.targetGrams)}</strong> ({current.targetGrams.toLocaleString()} g)
                  </div>
                )}
              </div>
            )}

            {/* Open Center Stage */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <SpringScale3D
                  maxKg={current.maxKg}
                  targetGrams={current.targetGrams}
                  userGrams={userGrams}
                  showGuide={showTicks || isSolved}
                  isSolved={isSolved}
                />
              </div>

              <div className="w-full lg:w-[410px] shrink-0 flex flex-col gap-5" data-no-tap="true">
                {/* Live Reading */}
                <div className="pb-4 border-b border-slate-200">
                  <div className="text-base sm:text-lg font-medium text-slate-500">Your dial reading</div>
                  <div
                    className={`text-4xl sm:text-5xl font-bold tabular-nums mt-1 ${
                      isSolved ? 'text-emerald-700' : 'text-blue-700'
                    }`}
                  >
                    {fmtKgG(userGrams)}
                  </div>
                  <div className="text-base text-slate-500 tabular-nums mt-1">
                    {userGrams.toLocaleString()} g total
                  </div>
                </div>

                {!isSolved ? (
                  <div className="flex flex-col gap-4">
                    {/* Whole kg steppers when multi-kg dial */}
                    {current.maxKg > 1 && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-base font-semibold text-slate-700">Whole kg jumps</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustUserGrams(-1000)}
                            disabled={userGrams < 1000}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base cursor-pointer disabled:opacity-40"
                          >
                            <Minus size={16} />
                            <span>1 kg</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustUserGrams(1000)}
                            disabled={userGrams + 1000 > current.maxKg * 1000}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base cursor-pointer disabled:opacity-40"
                          >
                            <Plus size={16} />
                            <span>1 kg</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Single-tick steppers */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-base font-semibold text-slate-700">
                        Single ticks ({current.stepG} g)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => adjustUserGrams(-current.stepG)}
                          disabled={userGrams < current.stepG}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-900 font-semibold text-base cursor-pointer disabled:opacity-40"
                        >
                          <Minus size={16} />
                          <span>{current.stepG} g</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustUserGrams(current.stepG)}
                          disabled={userGrams + current.stepG > current.maxKg * 1000}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-blue-900 font-semibold text-base cursor-pointer disabled:opacity-40"
                        >
                          <Plus size={16} />
                          <span>{current.stepG} g</span>
                        </button>
                      </div>
                    </div>

                    {/* Direct smooth needle slider */}
                    <div className="pt-1">
                      <div className="flex items-center justify-between text-sm sm:text-base font-medium text-slate-500 mb-1.5">
                        <span>0 g</span>
                        <span>Sweep needle</span>
                        <span>{current.maxKg} kg</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={current.maxKg * 1000}
                        step={current.stepG}
                        value={userGrams}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setWrongMsg('');
                          setUserGrams(val);
                          setUserGramsByScale((map) => ({ ...map, [scaleIdx]: val }));
                        }}
                        aria-label="Sweep dial needle"
                        className="w-full accent-blue-600 cursor-pointer h-2.5"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="py-3.5 px-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-lg mb-1">
                      <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                      <span>Exact match: {fmtKgG(current.targetGrams)}</span>
                    </div>
                    <p className="text-sm sm:text-base text-emerald-900 leading-relaxed">
                      {current.explanation}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Action Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {wrongMsg && !isSolved ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{wrongMsg}</span>
                  </div>
                ) : isSolved ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Needles aligned! Continue to the next dial.</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Align your blue needle with the red needle, then click Check.
                  </span>
                )}
              </div>

              <ActionButton size="md" onClick={handleCheckOrNext}>
                {isSolved
                  ? scaleIdx < SCALES.length - 1
                    ? 'Next Scale'
                    : 'Finish'
                  : 'Check Reading'}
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
              All Dial Scales <span className="text-emerald-600">Solved!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              You read every scale accurately — including 50 g and 100 g divisions.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-3 sm:grid-cols-6 divide-x divide-y sm:divide-y-0 divide-slate-200 mb-7 overflow-hidden">
              {SCALES.slice(0, 6).map((s) => (
                <div key={s.id} className="p-4 flex flex-col items-center">
                  <span className="text-sm font-medium text-slate-500">Scale ({s.label})</span>
                  <span className="text-base font-bold text-emerald-700 mt-1 tabular-nums whitespace-nowrap">
                    {fmtKgG(s.targetGrams)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  selectScale(0, true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Balance Match &amp; Double Line
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
