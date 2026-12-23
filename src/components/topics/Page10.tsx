import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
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
  AnimatedWeightSubtraction,
  TOTAL_SUBTRACTION_STEPS,
} from '../ui/Page10Visuals';

type Page10Stage = 'intro' | 'strategies' | 'practice' | 'complete';

interface SubDrill {
  id: string;
  prompt: string;
  aKg: number;
  aG: number;
  bKg: number;
  bG: number;
  options: string[];
  answer: string;
  clue: string;
  explanation: string;
}

const SUB_DRILLS: SubDrill[] = [
  {
    id: 's1',
    prompt: 'Rathna bought 2 kg 500 g rice for daily use and 1 kg 750 g for Pongal. How much extra rice did she buy for household use than for the Pongal festival?',
    aKg: 2,
    aG: 500,
    bKg: 1,
    bG: 750,
    options: ['1 kg 250 g', '750 g', '1 kg 750 g', '850 g'],
    answer: '750 g',
    clue: 'Borrow 1 kg from 2 kg → 1 kg 1,500 g. Subtract 1 kg 750 g.',
    explanation: '1 kg − 1 kg = 0 kg, and 1,500 g − 750 g = 750 g.',
  },
  {
    id: 's2',
    prompt: 'A flour sack weighs 5 kg. If 2 kg 400 g of flour is used for rotis, how much flour is left?',
    aKg: 5,
    aG: 0,
    bKg: 2,
    bG: 400,
    options: ['3 kg 400 g', '2 kg 600 g', '2 kg 400 g', '3 kg 600 g'],
    answer: '2 kg 600 g',
    clue: 'Borrow 1 kg from 5 kg → 4 kg 1,000 g. Subtract 2 kg 400 g.',
    explanation: '4 kg − 2 kg = 2 kg, and 1,000 g − 400 g = 600 g → 2 kg 600 g.',
  },
  {
    id: 's3',
    prompt: 'A basket has 6 kg 200 g apples. Out of this, 3 kg 700 g apples are sold. How much apples remain?',
    aKg: 6,
    aG: 200,
    bKg: 3,
    bG: 700,
    options: ['3 kg 500 g', '2 kg 300 g', '2 kg 500 g', '3 kg 300 g'],
    answer: '2 kg 500 g',
    clue: 'Borrow 1 kg from 6 kg → 5 kg 1,200 g. Subtract 3 kg 700 g.',
    explanation: '5 kg − 3 kg = 2 kg, and 1,200 g − 700 g = 500 g → 2 kg 500 g.',
  },
  {
    id: 's4',
    prompt: 'A rice sack weighs 8 kg 150 g. 4 kg 500 g rice is used for cooking. How much rice is left?',
    aKg: 8,
    aG: 150,
    bKg: 4,
    bG: 500,
    options: ['4 kg 350 g', '3 kg 350 g', '4 kg 650 g', '3 kg 650 g'],
    answer: '3 kg 650 g',
    clue: 'Borrow 1 kg from 8 kg → 7 kg 1,150 g. Subtract 4 kg 500 g.',
    explanation: '7 kg − 4 kg = 3 kg, and 1,150 g − 500 g = 650 g → 3 kg 650 g.',
  },
];

const SUB_STEP_DESCRIPTIONS: string[] = [
  'Step 1 of 8: Line up 2 kg 500 g and 1 kg 750 g in kg and g columns.',
  'Step 2 of 8: Compare grams — 500 g < 750 g, so we borrow 1 kg from 2 kg.',
  'Step 3 of 8: Borrow 1 kg (= 1,000 g) → leaves 1 kg and makes 1,500 g.',
  'Step 4 of 8: Subtract the ones place: 0 − 0 = 0.',
  'Step 5 of 8: Regroup tens: 5 gives 1 ten to 0 → 10 − 5 = 5.',
  'Step 6 of 8: Subtract hundreds: 14 − 7 = 7.',
  'Step 7 of 8: Subtract kilograms: 1 kg − 1 kg = 0 kg.',
  'Step 8 of 8: Final answer — Rathna bought 750 g extra rice!',
];

export const Page10: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page10Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [strategiesVisited, setStrategiesVisited] = useState<boolean>(false);

  // Stage 1: Textbook column subtraction mini-step animation (2 kg 500 g - 1 kg 750 g)
  const [teachStep, setTeachStep] = useState<number>(0);

  // Stage 2: Book-style subtraction questions with 4 clean options
  const [drillIdx, setDrillIdx] = useState<number>(0);
  const [drillDone, setDrillDone] = useState<Record<number, boolean>>({});
  const [selectedOptByIdx, setSelectedOptByIdx] = useState<Record<number, string | null>>({});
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

  const currentDrill = SUB_DRILLS[drillIdx];
  const verified = Boolean(drillDone[drillIdx]);
  const selectedOpt = selectedOptByIdx[drillIdx] ?? null;

  const openDrill = (idx: number) => {
    setDrillIdx(idx);
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(revealAnswers);
  };

  const resetCurrentDrill = () => {
    setDrillDone((p) => {
      const next = { ...p };
      delete next[drillIdx];
      return next;
    });
    setSelectedOptByIdx((p) => ({ ...p, [drillIdx]: null }));
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetAllPage10 = () => {
    setTeachStep(0);
    setStrategiesVisited(false);
    setDrillIdx(0);
    setDrillDone({});
    setSelectedOptByIdx({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    {
      key: 'strategies',
      label: 2,
      title: 'Subtraction Example (2 kg 500 g − 1 kg 750 g)',
      isDone: strategiesVisited || teachStep >= TOTAL_SUBTRACTION_STEPS - 1,
    },
    ...SUB_DRILLS.map((d, idx) => ({
      key: d.id,
      label: 3 + idx,
      title: `Question ${idx + 1} · ${d.aKg} kg ${d.aG > 0 ? `${d.aG} g ` : ''}− ${d.bKg} kg ${d.bG} g`,
      isDone: Boolean(drillDone[idx]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    if (slideIdx === 1) {
      setStage('strategies');
      return;
    }
    setStrategiesVisited(true);
    openDrill(slideIdx - 2);
    setStage('practice');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'strategies') {
      setTeachStep(TOTAL_SUBTRACTION_STEPS - 1);
    } else if (stage === 'practice') {
      setSelectedOptByIdx((p) => ({ ...p, [drillIdx]: currentDrill.answer }));
      setDrillDone((p) => ({ ...p, [drillIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, currentDrill, drillIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-10');
  }, [stage, markCompleted]);

  const handleSelectDrillOption = (opt: string) => {
    if (verified) return;
    setSelectedOptByIdx((p) => ({ ...p, [drillIdx]: opt }));
    if (opt === currentDrill.answer) {
      setWrongMsg('');
      setDrillDone((p) => ({ ...p, [drillIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setWrongMsg('Not quite! Borrow 1 kg = 1,000 g from the kg column first.');
    }
  };

  const handlePracticeNext = () => {
    if (!verified) return;
    if (drillIdx < SUB_DRILLS.length - 1) openDrill(drillIdx + 1);
    else setStage('complete');
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'strategies') {
        if (teachStep < TOTAL_SUBTRACTION_STEPS - 1) {
          setTeachStep((s) => s + 1);
        } else {
          jumpToSlide(2);
        }
      } else if (stage === 'practice' && verified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handlePracticeNext();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('practice');
      else if (stage === 'practice') {
        if (drillIdx > 0) openDrill(drillIdx - 1);
        else {
          setTeachStep(TOTAL_SUBTRACTION_STEPS - 1);
          setStage('strategies');
        }
      } else if (stage === 'strategies') {
        if (teachStep > 0) setTeachStep((s) => s - 1);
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
                left={<PdfStageLabel section="The Grocery Store" point="Intro" detail="Weight Subtraction" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage10();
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
                  Rathna&apos;s Extra Rice: <span className="text-blue-600">Subtraction</span>
                </>
              }
              description={
                <>
                  How much extra rice did she buy for household use than for the Pongal festival? Follow the textbook column method step by step for{' '}
                  <strong className="whitespace-nowrap text-slate-900">2 kg 500 g − 1 kg 750 g</strong>.
                </>
              }
              ctaLabel="Learn Subtraction"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'strategies' && (
          <motion.div
            key="strategies"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="The Grocery Store"
                    point="Subtraction (Extra Rice)"
                    detail="2 kg 500 g − 1 kg 750 g"
                  />
                }
                slides={allSlides}
                activeIndex={1}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setTeachStep(0);
                      setStrategiesVisited(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                How much extra rice did she buy for household use (2 kg 500 g) than for the Pongal festival (1 kg 750 g)?
              </h2>
            </div>

            {/* Open Textbook Column Animation (single tap = next mini-step, double tap = back) */}
            <div className="flex-1 min-h-0 flex items-center justify-center py-2">
              <AnimatedWeightSubtraction
                step={teachStep}
                onStepChange={setTeachStep}
              />
            </div>

            <div
              className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4"
              data-no-tap="true"
            >
              <span className="text-base sm:text-lg font-medium text-slate-600 min-w-0">
                {SUB_STEP_DESCRIPTIONS[teachStep]}
              </span>

              <div className="flex items-center gap-2.5 shrink-0">
                {teachStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setTeachStep((s) => Math.max(0, s - 1))}
                    className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm sm:text-base cursor-pointer transition-colors"
                  >
                    Previous
                  </button>
                )}
                <ActionButton
                  size="md"
                  onClick={() => {
                    if (teachStep < TOTAL_SUBTRACTION_STEPS - 1) {
                      setTeachStep((s) => Math.min(TOTAL_SUBTRACTION_STEPS - 1, s + 1));
                    } else {
                      jumpToSlide(2);
                    }
                  }}
                >
                  {teachStep < TOTAL_SUBTRACTION_STEPS - 1 ? 'Next Step' : 'Practice Questions'}
                </ActionButton>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'practice' && (
          <motion.div
            key={`p10-${drillIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="The Grocery Store"
                    point={`Question ${drillIdx + 1}`}
                    detail="Subtraction"
                  />
                }
                slides={allSlides}
                activeIndex={2 + drillIdx}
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
                      onClick={resetCurrentDrill}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
                {currentDrill.prompt}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {currentDrill.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentDrill.answer}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Book-Style Equation + 4 Clean Option Buttons */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-6 py-4 max-w-4xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <div className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-2 tabular-nums text-center">
                  <span className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                    <span className="text-blue-700">{currentDrill.aKg} kg</span>
                    {currentDrill.aG > 0 && (
                      <>
                        {' '}
                        <span className="text-amber-600">{currentDrill.aG} g</span>
                      </>
                    )}
                  </span>
                  <span className="text-4xl sm:text-6xl font-bold text-rose-500">−</span>
                  <span className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                    <span className="text-blue-700">{currentDrill.bKg} kg</span>{' '}
                    <span className="text-amber-600">{currentDrill.bG} g</span>
                  </span>
                  <span className="text-4xl sm:text-6xl font-bold text-slate-400">=</span>
                  <span
                    className={`text-4xl sm:text-6xl font-extrabold tracking-tight ${
                      verified ? 'text-emerald-700' : 'text-slate-300'
                    }`}
                  >
                    {verified ? currentDrill.answer : '?'}
                  </span>
                </div>
              </div>

              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {currentDrill.options.map((opt) => {
                  const selected = selectedOpt === opt;
                  const verifiedRight = verified && opt === currentDrill.answer;
                  const wrongPick = !verified && !!wrongMsg && selected;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={verified}
                      onClick={() => handleSelectDrillOption(opt)}
                      className={`py-4 px-3 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums transition-colors whitespace-nowrap flex items-center justify-center gap-2 ${
                        verifiedRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                          : wrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-900 cursor-pointer'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-950 cursor-pointer'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50 cursor-pointer'
                      }`}
                    >
                      <span>{opt}</span>
                      {verifiedRight && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {wrongMsg && !verified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-base sm:text-lg font-medium">
                    <XCircle size={22} className="shrink-0 text-rose-600" />
                    <span>{wrongMsg}</span>
                  </div>
                ) : verified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-base sm:text-lg font-semibold">
                    <CheckCircle2 size={22} className="shrink-0" />
                    <span>Correct! {currentDrill.explanation}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Choose the matching answer below.
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!verified}
                onClick={handlePracticeNext}
              >
                {drillIdx < SUB_DRILLS.length - 1 ? 'Next Question' : 'Finish'}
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
              Weight Subtraction <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              Rathna bought <strong className="whitespace-nowrap">750 g</strong> extra rice, and you completed all 4 questions!
            </p>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage10();
                  setIntroVisited(true);
                  setStage('strategies');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Word Problems (Let Us Do Q1–Q7)
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
