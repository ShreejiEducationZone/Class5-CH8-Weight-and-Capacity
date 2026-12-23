import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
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
  AnimatedWeightAddition,
  RichLadderGraphic,
  TOTAL_ADDITION_STEPS,
} from '../ui/Page9Visuals';

type Page9Stage = 'intro' | 'ladder' | 'strategies' | 'practice' | 'complete';

interface LadderRung {
  id: 'mg' | 'g' | 'kg' | 'quintal';
  left: string;
  right: string;
  smallName: string;
  bigName: string;
  multiplier: string;
  note: string;
  example: string;
}

const LADDER_STEPS: LadderRung[] = [
  {
    id: 'mg',
    left: '1,000 mg',
    right: '1 g',
    smallName: '1 mg (tiny ant)',
    bigName: '1 g (sugar cube)',
    multiplier: '× 1,000',
    note: 'Used for ants, spices, and medicine tablets',
    example: '1,000 tiny 1 mg ants together weigh 1 gram!',
  },
  {
    id: 'g',
    left: '1,000 g',
    right: '1 kg',
    smallName: '1 g (spice pinch)',
    bigName: '1 kg (grocery packet)',
    multiplier: '× 1,000',
    note: 'Used for vegetables, sugar, rice, and fruits',
    example: 'Two 500 g packets or 1,000 grams make 1 kilogram!',
  },
  {
    id: 'kg',
    left: '100 kg',
    right: '1 quintal',
    smallName: '1 kg (1 bag)',
    bigName: '1 quintal (big sack)',
    multiplier: '× 100',
    note: 'Used by farmers for grain sacks and harvests',
    example: '100 bags of 1 kg rice fill 1 big quintal sack!',
  },
  {
    id: 'quintal',
    left: '10 quintals',
    right: '1 tonne',
    smallName: '1 quintal (100 kg)',
    bigName: '1 tonne (1,000 kg)',
    multiplier: '× 10',
    note: 'Used for loaded trucks, elephants, and whales',
    example: '10 big quintal sacks (1,000 kg) equal 1 tonne!',
  },
];

interface AddPractice {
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

const ADD_DRILLS: AddPractice[] = [
  {
    id: 'p1',
    prompt: 'Rathna bought 2 kg 500 g rice for daily use and 1 kg 750 g additional rice for Pongal. How much total rice did she buy?',
    aKg: 2,
    aG: 500,
    bKg: 1,
    bG: 750,
    options: ['3 kg 250 g', '4 kg 250 g', '4 kg 750 g', '3 kg 750 g'],
    answer: '4 kg 250 g',
    clue: '2 kg + 1 kg = 3 kg, and 500 g + 750 g = 1,250 g = 1 kg + 250 g.',
    explanation: '500 g + 750 g = 1,250 g (1 kg + 250 g) → 4 kg 250 g.',
  },
  {
    id: 'p2',
    prompt: 'Aarav bought 3 kg 500 g rice and 2 kg 750 g wheat flour from the grocery store. What total weight did he buy?',
    aKg: 3,
    aG: 500,
    bKg: 2,
    bG: 750,
    options: ['5 kg 250 g', '6 kg 250 g', '5 kg 750 g', '6 kg 500 g'],
    answer: '6 kg 250 g',
    clue: '3 kg + 2 kg = 5 kg, and 500 g + 750 g = 1,250 g = 1 kg + 250 g.',
    explanation: '500 g + 750 g = 1,250 g (1 kg + 250 g) → 6 kg 250 g.',
  },
  {
    id: 'p3',
    prompt: 'Meera bought 4 kg 400 g potatoes and 1 kg 800 g onions for her kitchen. How much total vegetables did she buy?',
    aKg: 4,
    aG: 400,
    bKg: 1,
    bG: 800,
    options: ['5 kg 200 g', '6 kg 400 g', '6 kg 200 g', '5 kg 120 g'],
    answer: '6 kg 200 g',
    clue: '4 kg + 1 kg = 5 kg, and 400 g + 800 g = 1,200 g = 1 kg + 200 g.',
    explanation: '400 g + 800 g = 1,200 g (1 kg + 200 g) → 6 kg 200 g.',
  },
  {
    id: 'p4',
    prompt: 'A shopkeeper packed 6 kg 250 g sugar and 3 kg 750 g flour together. What is the total weight?',
    aKg: 6,
    aG: 250,
    bKg: 3,
    bG: 750,
    options: ['9 kg 500 g', '9 kg 100 g', '10 kg 250 g', '10 kg'],
    answer: '10 kg',
    clue: '250 g + 750 g = 1,000 g = 1 kg with 0 g left.',
    explanation: '250 g + 750 g = 1,000 g = 1 kg → 10 kg exact.',
  },
];

const ADD_STEP_DESCRIPTIONS: string[] = [
  'Step 1 of 8: Start with both rice weights to add together.',
  'Step 2 of 8: Group kilograms (kg) on the left and grams (g) on the right.',
  'Step 3 of 8: Add the kilograms: 2 kg + 1 kg = 3 kg.',
  'Step 4 of 8: Add the grams: 500 g + 750 g = 1,250 g.',
  'Step 5 of 8: Split 1,250 g into 1 kg + 250 g (since 1,000 g = 1 kg).',
  'Step 6 of 8: Carry 1 kg over from grams to kilograms (3 kg + 1 kg).',
  'Step 7 of 8: Kilograms become 4 kg, with 250 g remaining.',
  'Step 8 of 8: Combine both sides — Rathna bought 4 kg 250 g rice!',
];

export const Page9: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page9Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [ladderVisited, setLadderVisited] = useState<boolean>(false);
  const [strategiesVisited, setStrategiesVisited] = useState<boolean>(false);
  const [activeRung, setActiveRung] = useState<number>(0);
  const [packedRungs, setPackedRungs] = useState<Record<number, boolean>>({ 0: true });

  // Stage 2: Step-by-step animated addition (2 kg 500 g + 1 kg 750 g)
  const [teachStep, setTeachStep] = useState<number>(0);

  // Stage 3: Normal Question Practice with 4 Options (No Bonus labels, No boxes)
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

  const currentDrill = ADD_DRILLS[drillIdx];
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

  const resetAllPage9 = () => {
    setActiveRung(0);
    setPackedRungs({ 0: true });
    setLadderVisited(false);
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
      key: 'ladder',
      label: 2,
      title: 'Weight Unit Ladder',
      isDone: ladderVisited || Object.keys(packedRungs).length >= LADDER_STEPS.length,
    },
    {
      key: 'strategies',
      label: 3,
      title: "Rathna's Rice Addition",
      isDone: strategiesVisited || teachStep >= TOTAL_ADDITION_STEPS - 1,
    },
    ...ADD_DRILLS.map((d, idx) => ({
      key: d.id,
      label: 4 + idx,
      title: `Question ${idx + 1} · ${d.aKg} kg ${d.aG} g + ${d.bKg} kg ${d.bG} g`,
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
      setStage('ladder');
      return;
    }
    setLadderVisited(true);
    if (slideIdx === 2) {
      setStage('strategies');
      return;
    }
    setStrategiesVisited(true);
    openDrill(slideIdx - 3);
    setStage('practice');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'strategies') {
      setTeachStep(TOTAL_ADDITION_STEPS - 1);
    } else if (stage === 'practice') {
      setSelectedOptByIdx((p) => ({ ...p, [drillIdx]: currentDrill.answer }));
      setDrillDone((p) => ({ ...p, [drillIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, currentDrill, drillIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-9');
  }, [stage, markCompleted]);

  const handleSelectDrillOption = (opt: string) => {
    if (verified) return;
    setSelectedOptByIdx((p) => ({ ...p, [drillIdx]: opt }));
    if (opt === currentDrill.answer) {
      setWrongMsg('');
      setDrillDone((p) => ({ ...p, [drillIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      const gSum = currentDrill.aG + currentDrill.bG;
      setWrongMsg(
        `Not quite! ${currentDrill.aG} g + ${currentDrill.bG} g = ${gSum.toLocaleString()} g — carry +1 kg over.`
      );
    }
  };

  const handlePracticeNext = () => {
    if (!verified) return;
    if (drillIdx < ADD_DRILLS.length - 1) openDrill(drillIdx + 1);
    else setStage('complete');
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'ladder') jumpToSlide(2);
      else if (stage === 'strategies') {
        if (teachStep < TOTAL_ADDITION_STEPS - 1) {
          setTeachStep((s) => s + 1);
        } else {
          jumpToSlide(3);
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
          setTeachStep(TOTAL_ADDITION_STEPS - 1);
          setStage('strategies');
        }
      } else if (stage === 'strategies') {
        if (teachStep > 0) setTeachStep((s) => s - 1);
        else setStage('ladder');
      } else if (stage === 'ladder') setStage('intro');
      else if (stage === 'intro') prevTopic();
    }
  );

  const activeLadder = LADDER_STEPS[activeRung];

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
                left={<PdfStageLabel section="From Tiny to Big" point="Intro" detail="Ladder & Addition" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage9();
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
                  From Tiny to Big &amp; <span className="text-blue-600">Rathna&apos;s Grocery</span>
                </>
              }
              description={
                <>
                  Explore how small weights bundle into big units, then watch step-by-step how{' '}
                  <strong className="whitespace-nowrap text-slate-900">2 kg 500 g + 1 kg 750 g</strong>{' '}
                  adds up cleanly.
                </>
              }
              ctaLabel="Explore the Weight Ladder"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'ladder' && (
          <motion.div
            key="ladder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={<PdfStageLabel section="From Tiny to Big" point="Unit Ladder" detail="Interactive Weight Guide" />}
                slides={allSlides}
                activeIndex={1}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRung(0);
                      setPackedRungs({ 0: true });
                      setLadderVisited(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Tap each step to see how smaller weights pack into bigger units
              </h2>
            </div>

            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-4 max-w-5xl mx-auto w-full" data-no-tap="true">
              <div className="flex-1 w-full flex flex-col gap-3">
                {LADDER_STEPS.map((row, idx) => {
                  const active = activeRung === idx;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => {
                        setActiveRung(idx);
                        setPackedRungs((p) => ({ ...p, [idx]: true }));
                      }}
                      className={`rounded-2xl border-2 px-5 py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-blue-50 border-blue-600'
                          : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <span
                          className={`w-10 h-10 rounded-full font-bold text-lg flex items-center justify-center shrink-0 tabular-nums ${
                            active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                          {row.left} = <span className="text-emerald-700">{row.right}</span>
                        </span>
                      </div>
                      <span className="text-base font-semibold text-blue-700 shrink-0 tabular-nums">
                        {row.multiplier}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="w-full lg:w-[420px] shrink-0 flex flex-col items-center text-center gap-4 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-8">
                <div className="text-lg font-bold text-blue-700">
                  Step {activeRung + 1}: {activeLadder.smallName} → {activeLadder.bigName}
                </div>

                <motion.div
                  key={activeLadder.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full rounded-2xl bg-white border border-slate-200 p-5 flex flex-col items-center"
                >
                  <RichLadderGraphic id={activeLadder.id} packed={Boolean(packedRungs[activeRung])} />
                  <div className="text-2xl font-bold text-slate-900 tabular-nums mt-2">
                    {activeLadder.left} = <span className="text-emerald-700">{activeLadder.right}</span>
                  </div>
                </motion.div>

                <p className="text-lg font-medium text-slate-700 leading-relaxed">
                  {activeLadder.example}
                </p>
                <p className="text-base text-slate-500">
                  {activeLadder.note}
                </p>

                {activeRung < LADDER_STEPS.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = activeRung + 1;
                      setActiveRung(next);
                      setPackedRungs((p) => ({ ...p, [next]: true }));
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-50 border border-blue-300 hover:bg-blue-100 text-blue-900 font-semibold text-base cursor-pointer transition-colors"
                  >
                    <span>See Next Bigger Unit</span>
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <span className="text-lg sm:text-xl font-medium text-slate-600">
                Next: Watch how Rathna adds 2 kg 500 g + 1 kg 750 g step by step.
              </span>
              <ActionButton
                size="md"
                onClick={() => jumpToSlide(2)}
              >
                Learn Addition
              </ActionButton>
            </div>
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
                    point="Addition (Rathna's Rice)"
                    detail="2 kg 500 g + 1 kg 750 g"
                  />
                }
                slides={allSlides}
                activeIndex={2}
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
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
                Rathna bought 2 kg 500 g rice for daily use and 1 kg 750 g additional rice for the upcoming Pongal festival. How much total rice did she buy?
              </h2>
            </div>

            {/* Open Canvas (No data-no-tap so single tap = next step, double tap = back step) */}
            <div className="flex-1 min-h-0 flex items-center justify-center py-2">
              <AnimatedWeightAddition
                aKg={2}
                aG={500}
                bKg={1}
                bG={750}
                step={teachStep}
                onStepChange={setTeachStep}
              />
            </div>

            <div
              className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4"
              data-no-tap="true"
            >
              <span className="text-base sm:text-lg font-medium text-slate-600 min-w-0">
                {ADD_STEP_DESCRIPTIONS[teachStep]}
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
                    if (teachStep < TOTAL_ADDITION_STEPS - 1) {
                      setTeachStep((s) => Math.min(TOTAL_ADDITION_STEPS - 1, s + 1));
                    } else {
                      jumpToSlide(3);
                    }
                  }}
                >
                  {teachStep < TOTAL_ADDITION_STEPS - 1 ? 'Next Step' : 'Practice Questions'}
                </ActionButton>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'practice' && (
          <motion.div
            key={`p9-${drillIdx}`}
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
                    detail="Addition"
                  />
                }
                slides={allSlides}
                activeIndex={3 + drillIdx}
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

            {/* Open Question + 4 Clean Option Buttons */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-6 py-4 max-w-4xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <div className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-2 tabular-nums text-center">
                  <span className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                    <span className="text-blue-700">{currentDrill.aKg} kg</span>{' '}
                    <span className="text-amber-600">{currentDrill.aG} g</span>
                  </span>
                  <span className="text-4xl sm:text-6xl font-bold text-slate-400">+</span>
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
                {drillIdx < ADD_DRILLS.length - 1 ? 'Next Question' : 'Finish'}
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
              Weight Addition <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              Rathna bought <strong className="whitespace-nowrap">4 kg 250 g</strong> total rice, and you completed all 4 questions!
            </p>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage9();
                  setIntroVisited(true);
                  setLadderVisited(true);
                  setStage('strategies');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Rathna&apos;s Extra Rice Subtraction
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
