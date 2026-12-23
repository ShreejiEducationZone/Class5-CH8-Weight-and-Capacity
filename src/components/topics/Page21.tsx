import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  CupSoda,
  Droplets,
  Eye,
  IndianRupee,
  Lightbulb,
  Milk,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { Mascot3D } from '../mascot/Mascot3D';
import { ActionButton } from '../ui/ActionButton';
import { IntroHero } from '../ui/IntroHero';
import { LessonTopBar, PdfStageLabel } from '../ui/SlideNav';
import {
  getTotalPage21Steps,
  PAGE21_STEP_DESCRIPTIONS,
  Page21StepDots,
  Page21Visuals,
} from '../ui/Page21Visuals';

type Page21Stage = 'intro' | 'play' | 'complete';

interface CapStoryPart {
  id: string;
  numLabel: string;
  title: string;
  icon: 'water' | 'milk' | 'rupee' | 'juice';
  prompt: string;
  options: string[];
  answer: string;
  clue: string;
  explanation: string;
}

const STORY_PARTS: CapStoryPart[] = [
  {
    id: 'q1',
    numLabel: 'Q1',
    title: "Riya vs Aarav's Picnic Water",
    icon: 'water',
    prompt:
      'Riya fills one 2 L bottle and four 500 ml bottles. Aarav fills three 750 ml bottles. Who filled more water, and how much more?',
    options: [
      'Riya · 1 L 750 ml',
      'Riya · 1 L 250 ml',
      'Aarav · 1 L 750 ml',
      'Riya · 2 L 250 ml',
    ],
    answer: 'Riya · 1 L 750 ml',
    clue: 'Find Riya’s total (2 L + four 500 ml) and Aarav’s total (3 × 750 ml), then subtract.',
    explanation: 'Riya = 4,000 ml. Aarav = 2,250 ml. Difference = 1,750 ml = 1 L 750 ml.',
  },
  {
    id: 'q2a',
    numLabel: 'Q2(a)',
    title: 'Milk Poured into 8 Glasses',
    icon: 'milk',
    prompt:
      'A bottle of milk is poured equally into 8 glasses (leaving 120 ml). If each glass holds 360 ml, what is the total in the 8 glasses?',
    options: ['2,480 ml', '2,880 ml', '3,000 ml', '2,680 ml'],
    answer: '2,880 ml',
    clue: 'Multiply 8 glasses × 360 ml by splitting into (8 × 300) + (8 × 60).',
    explanation: '8 × 360 ml = (8 × 300) + (8 × 60) = 2,400 + 480 = 2,880 ml.',
  },
  {
    id: 'q2b',
    numLabel: 'Q2(b)',
    title: 'Initial Milk in Bottle',
    icon: 'milk',
    prompt:
      'With 2,880 ml in the 8 glasses plus 120 ml left in the bottle, how much milk was in the bottle initially?',
    options: ['2,900 ml', '3,100 ml', '3,000 ml', '3,200 ml'],
    answer: '3,000 ml',
    clue: 'Add the milk poured into the 8 glasses (2,880 ml) and the leftover 120 ml.',
    explanation: '2,880 ml + 120 ml = 3,000 ml (3 L).',
  },
  {
    id: 'q2c',
    numLabel: 'Q2(c)',
    title: 'Cost of 3 Litres Milk',
    icon: 'rupee',
    prompt: 'If 1 L of milk costs ₹40, how much will 3 L of milk cost?',
    options: ['₹80', '₹120', '₹160', '₹100'],
    answer: '₹120',
    clue: 'Multiply the 1 L cost (₹40) by 3 litres.',
    explanation: '1 L → ₹40, so 3 L → 3 × ₹40 = ₹120.',
  },
  {
    id: 'q3a',
    numLabel: 'Q3(a)',
    title: 'Orange Juice Stall Glasses',
    icon: 'juice',
    prompt:
      'A juice vendor has a 5 L container of orange juice. Each glass holds 250 ml. How many full glasses can he serve?',
    options: ['15 glasses', '20 glasses', '25 glasses', '10 glasses'],
    answer: '20 glasses',
    clue: 'Count how many 250 ml glasses fill 1 L (1,000 ml), then multiply by 5 litres.',
    explanation: '4 glasses = 1 L, so 5 L = 5 × 4 = 20 glasses.',
  },
  {
    id: 'q3b',
    numLabel: 'Q3(b)',
    title: 'Juice Left After 10 Glasses',
    icon: 'juice',
    prompt:
      'If he has already served 10 glasses (250 ml each), how much juice is left in the 5 L container?',
    options: ['2,000 ml', '1,500 ml', '2,500 ml', '3,500 ml'],
    answer: '2,500 ml',
    clue: 'Find 10 × 250 ml served, then subtract from 5,000 ml (5 L).',
    explanation: '10 × 250 ml = 2,500 ml served. 5,000 − 2,500 = 2,500 ml left.',
  },
  {
    id: 'q3c',
    numLabel: 'Q3(c)',
    title: 'Juice Stall Earnings',
    icon: 'rupee',
    prompt:
      'If 250 ml of juice is sold at ₹25, how much will he earn by selling all 5 L (20 glasses)?',
    options: ['₹250', '₹400', '₹500', '₹600'],
    answer: '₹500',
    clue: 'Multiply all 20 glasses by ₹25 per glass.',
    explanation: '20 glasses × ₹25 = ₹500 (or 5 L × ₹100 = ₹500).',
  },
];

const StoryIcon: React.FC<{ icon: CapStoryPart['icon'] }> = ({ icon }) => {
  switch (icon) {
    case 'water':
      return <Droplets size={18} className="text-blue-600 shrink-0" />;
    case 'milk':
      return <Milk size={18} className="text-sky-700 shrink-0" />;
    case 'rupee':
      return <IndianRupee size={18} className="text-emerald-700 shrink-0" />;
    default:
      return <CupSoda size={18} className="text-amber-600 shrink-0" />;
  }
};

export const Page21: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page21Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [pIdx, setPIdx] = useState<number>(0);
  const [subStepByIdx, setSubStepByIdx] = useState<Record<number, number>>({});
  const [selectedOptByIdx, setSelectedOptByIdx] = useState<Record<number, string | null>>({});
  const [partDone, setPartDone] = useState<Record<number, boolean>>({});
  const [wrongMsg, setWrongMsg] = useState<string>('');

  const [showClue, setShowClue] = useState<boolean>(false);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [clearTick, setClearTick] = useState<number>(0);
  const wonAtRef = useRef<number>(0);

  useEffect(() => {
    setMascotVisible(false);
    stopTimer();
    return () => {
      stopTimer();
      setMascotVisible(true);
    };
  }, [setMascotVisible, stopTimer]);

  const current = STORY_PARTS[pIdx];
  const totalSteps = getTotalPage21Steps(current.id);
  const subStep = subStepByIdx[pIdx] ?? 0;
  const maxStep = totalSteps - 1;
  const onFinalStep = subStep >= maxStep;
  const selectedOpt = selectedOptByIdx[pIdx] ?? null;
  const verified = Boolean(partDone[pIdx]);

  const setSubStep = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(maxStep, next));
      setSubStepByIdx((p) => ({ ...p, [pIdx]: clamped }));
      setWrongMsg('');
    },
    [pIdx, maxStep]
  );

  const openPart = useCallback(
    (idx: number) => {
      setPIdx(idx);
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentPart = useCallback(() => {
    setPartDone((p) => {
      const next = { ...p };
      delete next[pIdx];
      return next;
    });
    setSubStepByIdx((p) => ({ ...p, [pIdx]: 0 }));
    setSelectedOptByIdx((p) => ({ ...p, [pIdx]: null }));
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
    setClearTick((t) => t + 1);
  }, [pIdx]);

  const resetAllPage21 = useCallback(() => {
    setPIdx(0);
    setSubStepByIdx({});
    setSelectedOptByIdx({});
    setPartDone({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
    setClearTick((t) => t + 1);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...STORY_PARTS.map((s, i) => ({
      key: s.id,
      label: 2 + i,
      title: `${s.numLabel} · ${s.title}`,
      isDone: Boolean(partDone[i]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    openPart(slideIdx - 1);
    setStage('play');
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setShowAnswer(true);
      setSubStepByIdx((p) => ({ ...p, [pIdx]: maxStep }));
      setSelectedOptByIdx((p) => ({ ...p, [pIdx]: current.answer }));
      setPartDone((p) => ({ ...p, [pIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, pIdx, maxStep]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-21');
  }, [stage, markCompleted]);

  const handleSelectOption = (opt: string) => {
    if (verified || !onFinalStep) return;
    setSelectedOptByIdx((p) => ({ ...p, [pIdx]: opt }));
    if (opt === current.answer) {
      setWrongMsg('');
      setPartDone((p) => ({ ...p, [pIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setWrongMsg(`Not "${opt}". ${current.clue}`);
    }
  };

  const handleNext = useCallback(() => {
    if (!onFinalStep) {
      setSubStep(subStep + 1);
      return;
    }
    if (!verified) return;
    if (pIdx < STORY_PARTS.length - 1) openPart(pIdx + 1);
    else setStage('complete');
  }, [onFinalStep, subStep, setSubStep, verified, pIdx, openPart]);

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'play') {
        if (!onFinalStep) setSubStep(subStep + 1);
        else if (verified) {
          if (Date.now() - wonAtRef.current < 800) return;
          handleNext();
        }
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('play');
      else if (stage === 'play') {
        if (subStep > 0) setSubStep(subStep - 1);
        else if (pIdx > 0) openPart(pIdx - 1);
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
                left={
                  <PdfStageLabel
                    section="Let Us Solve"
                    point="Intro"
                    detail="Picnic, Milk & Juice"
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
                      resetAllPage21();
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
                  Let Us Solve: <span className="text-blue-600">Picnic, Milk &amp; Juice</span>
                </>
              }
              description="Compare Riya and Aarav's picnic water bottles, pour 8 glasses of milk, and run a 5-litre orange juice stall."
              ctaLabel="Start Q1–Q3 Challenges"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p21-${pIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header Row 1 */}
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={
                  <div className="flex items-center gap-2 min-w-0">
                    <StoryIcon icon={current.icon} />
                    <PdfStageLabel
                      section="Let Us Solve"
                      point={current.numLabel}
                      detail={current.title}
                    />
                  </div>
                }
                slides={allSlides}
                activeIndex={1 + pIdx}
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
                      onClick={resetCurrentPart}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[1.8rem] font-bold text-slate-900 tracking-tight leading-snug">
                {current.prompt}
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

            {/* Full-Width Open Visual Stage + Step Dots + Options on Final Step */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-3 py-2 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-3 w-full">
                <Page21Visuals
                  key={`${current.id}-${clearTick}`}
                  partId={current.id}
                  subStep={subStep}
                  verified={verified}
                />
                <Page21StepDots total={totalSteps} step={subStep} onChange={setSubStep} />
              </div>

              {/* 4 Big Selectable Option Buttons (shown on final step) */}
              {onFinalStep && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5"
                >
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
                        className={`py-3.5 px-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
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
                </motion.div>
              )}
            </div>

            {/* Bottom Action Dock */}
            <div
              className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4"
              data-no-tap="true"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {wrongMsg && !verified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-base sm:text-lg font-medium">
                    <XCircle size={22} className="shrink-0 text-rose-600" />
                    <span>{wrongMsg}</span>
                  </div>
                ) : verified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-base sm:text-lg font-semibold">
                    <CheckCircle2 size={22} className="shrink-0" />
                    <span>Verified! {current.explanation}</span>
                  </div>
                ) : (
                  <span className="text-base sm:text-lg font-medium text-slate-600">
                    {PAGE21_STEP_DESCRIPTIONS[current.id]?.[subStep] ?? 'Choose the right option.'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {subStep > 0 && !verified && (
                  <button
                    type="button"
                    onClick={() => setSubStep(subStep - 1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer transition-colors"
                  >
                    <ArrowLeft size={17} />
                    <span>Previous</span>
                  </button>
                )}

                {(!onFinalStep || verified) && (
                  <ActionButton size="md" onClick={handleNext}>
                    {verified
                      ? pIdx < STORY_PARTS.length - 1
                        ? 'Next Part'
                        : 'Finish'
                      : 'Next Step'}
                  </ActionButton>
                )}
              </div>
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
              Picnic, Milk &amp; Juice <span className="text-emerald-600">Solved!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              You solved all three real-world capacity stories accurately.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 mb-7 overflow-hidden">
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Q1 Picnic Difference</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">1 L 750 ml</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Q2 Milk Bottle &amp; Cost</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">3,000 ml · ₹120</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Q3 Juice Stall</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">20 glasses · ₹500</span>
              </div>
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage21();
                  setIntroVisited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Oil Drums, Buttermilk &amp; Finale
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
