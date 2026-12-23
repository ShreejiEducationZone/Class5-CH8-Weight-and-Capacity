import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bike,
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
  BreakdownPart,
  DoubleLineVisualStage,
  TOTAL_P14_STEPS,
} from '../ui/Page14Visuals';

type Page14Stage = 'intro' | 'play' | 'complete';

interface RateOption {
  label: string;
  value: number;
}

interface RateStep {
  id: string;
  tag: string;
  prompt: string;
  topBaseVal: number;
  topUnit: string;
  botBaseVal: number;
  botPrefix: string;
  botSuffix: string;
  targetMult: number;
  multChoices: number[];
  expected: number;
  expectedLabel: string;
  options: RateOption[];
  clue: string;
  explanation: string;
  breakdownTitle: string;
  breakdownParts: BreakdownPart[];
  breakdownCombineExpr: string;
  stepCaptions: [string, string, string, string];
  isScrap?: boolean;
}

const RATE_STEPS: RateStep[] = [
  {
    id: 'q2',
    tag: 'Q2 · Meal Rice',
    prompt: '4 people need 500 g of rice. How many grams of rice are needed for 8 people?',
    topBaseVal: 4,
    topUnit: 'people',
    botBaseVal: 500,
    botPrefix: '',
    botSuffix: ' g',
    targetMult: 2,
    multChoices: [1, 2, 3],
    expected: 1000,
    expectedLabel: '1,000 g',
    options: [
      { label: '750 g', value: 750 },
      { label: '1,000 g', value: 1000 },
      { label: '1,500 g', value: 1500 },
      { label: '2,000 g', value: 2000 },
    ],
    clue: '8 people is double (×2) of 4 people — double the 500 g of rice too.',
    explanation: '8 people is ×2 of 4 people, so 500 g × 2 = 1,000 g.',
    breakdownTitle: 'Multiply Rice by ×2',
    breakdownParts: [
      { label: 'First 4 people', expr: '500 g' },
      { label: 'Next 4 people', expr: '500 g' },
    ],
    breakdownCombineExpr: '500 g × 2 =',
    stepCaptions: [
      'Step 1 of 4: Start with the base rate — 4 people need 500 g of rice.',
      'Step 2 of 4: On the top line, 4 people × 2 reaches 8 people.',
      'Step 3 of 4: Multiply the bottom line by the same ×2 → 500 g × 2.',
      'Add 500 g + 500 g and pick the matching rice weight below.',
    ],
  },
  {
    id: 'q3',
    tag: 'Q3 · Tomatoes',
    prompt: '5 kg of tomatoes cost ₹73. How much will 10 kg of tomatoes cost?',
    topBaseVal: 5,
    topUnit: 'kg',
    botBaseVal: 73,
    botPrefix: '₹',
    botSuffix: '',
    targetMult: 2,
    multChoices: [1, 2, 3],
    expected: 146,
    expectedLabel: '₹146',
    options: [
      { label: '₹136', value: 136 },
      { label: '₹143', value: 143 },
      { label: '₹146', value: 146 },
      { label: '₹156', value: 156 },
    ],
    clue: '10 kg is double (×2) of 5 kg — double ₹73 as well.',
    explanation: '10 kg is ×2 of 5 kg, so ₹73 × 2 = ₹146.',
    breakdownTitle: 'Split ₹73 into Tens & Ones (×2)',
    breakdownParts: [
      { label: 'Tens: 70 × 2', expr: '₹140' },
      { label: 'Ones: 3 × 2', expr: '₹6' },
    ],
    breakdownCombineExpr: '₹140 + ₹6 =',
    stepCaptions: [
      'Step 1 of 4: Start with 5 kg of tomatoes costing ₹73.',
      'Step 2 of 4: 5 kg × 2 jumps to 10 kg on the top line.',
      'Step 3 of 4: Split ₹73 × 2 into (₹70 × 2) + (₹3 × 2).',
      'Combine ₹140 + ₹6 and select the total cost below.',
    ],
  },
  {
    id: '4a',
    tag: "Q4 (a) · Nitesh's Scrap Cart",
    prompt: 'Nitesh paid ₹8 for every 1 kg of old newspaper. How much did he pay for 16 kg?',
    topBaseVal: 1,
    topUnit: 'kg',
    botBaseVal: 8,
    botPrefix: '₹',
    botSuffix: '',
    targetMult: 16,
    multChoices: [1, 2, 5, 10, 16],
    expected: 128,
    expectedLabel: '₹128',
    options: [
      { label: '₹118', value: 118 },
      { label: '₹128', value: 128 },
      { label: '₹138', value: 138 },
      { label: '₹148', value: 148 },
    ],
    clue: 'Split 16 × ₹8 into (10 × 8) + (6 × 8).',
    explanation: '16 × ₹8 = (10 × 8) + (6 × 8) = ₹80 + ₹48 = ₹128.',
    breakdownTitle: 'Split 16 kg into 10 kg + 6 kg (×₹8)',
    breakdownParts: [
      { label: '10 kg × ₹8', expr: '₹80' },
      { label: '6 kg × ₹8', expr: '₹48' },
    ],
    breakdownCombineExpr: '₹80 + ₹48 =',
    stepCaptions: [
      'Step 1 of 4: Nitesh pays ₹8 for 1 kg of old newspaper.',
      'Step 2 of 4: Scale the weight from 1 kg to 16 kg using ×16.',
      'Step 3 of 4: Split 16 × ₹8 into easier parts: (10 × ₹8) + (6 × ₹8).',
      'Add ₹80 + ₹48 and choose the amount Nitesh paid below.',
    ],
    isScrap: true,
  },
  {
    id: '4b',
    tag: "Q4 (b) · Nitesh's Scrap Cart",
    prompt: 'He paid ₹200 for 10 kg of iron. How much did he pay for 20 kg of iron?',
    topBaseVal: 10,
    topUnit: 'kg',
    botBaseVal: 200,
    botPrefix: '₹',
    botSuffix: '',
    targetMult: 2,
    multChoices: [1, 2, 3],
    expected: 400,
    expectedLabel: '₹400',
    options: [
      { label: '₹220', value: 220 },
      { label: '₹300', value: 300 },
      { label: '₹400', value: 400 },
      { label: '₹500', value: 500 },
    ],
    clue: '20 kg is double (×2) of 10 kg — double ₹200 too.',
    explanation: '10 kg × 2 = 20 kg, so ₹200 × 2 = ₹400.',
    breakdownTitle: 'Multiply Cost by ×2',
    breakdownParts: [
      { label: 'First 10 kg', expr: '₹200' },
      { label: 'Next 10 kg', expr: '₹200' },
    ],
    breakdownCombineExpr: '₹200 × 2 =',
    stepCaptions: [
      'Step 1 of 4: Start with 10 kg of iron costing ₹200.',
      'Step 2 of 4: 10 kg × 2 jumps to 20 kg of iron.',
      'Step 3 of 4: Apply the same ×2 jump to ₹200.',
      'Calculate ₹200 × 2 and select the answer below.',
    ],
    isScrap: true,
  },
  {
    id: '4c',
    tag: "Q4 (c) · Nitesh's Scrap Cart",
    prompt: 'He paid ₹30 for 5 kg of plastic. How much did he pay for 10 kg of plastic?',
    topBaseVal: 5,
    topUnit: 'kg',
    botBaseVal: 30,
    botPrefix: '₹',
    botSuffix: '',
    targetMult: 2,
    multChoices: [1, 2, 3],
    expected: 60,
    expectedLabel: '₹60',
    options: [
      { label: '₹45', value: 45 },
      { label: '₹50', value: 50 },
      { label: '₹60', value: 60 },
      { label: '₹90', value: 90 },
    ],
    clue: '10 kg is double (×2) of 5 kg — double ₹30 as well.',
    explanation: '5 kg × 2 = 10 kg, so ₹30 × 2 = ₹60.',
    breakdownTitle: 'Multiply Cost by ×2',
    breakdownParts: [
      { label: 'First 5 kg', expr: '₹30' },
      { label: 'Next 5 kg', expr: '₹30' },
    ],
    breakdownCombineExpr: '₹30 × 2 =',
    stepCaptions: [
      'Step 1 of 4: Start with 5 kg of plastic costing ₹30.',
      'Step 2 of 4: 5 kg × 2 reaches 10 kg of plastic.',
      'Step 3 of 4: Multiply ₹30 by the same ×2 jump.',
      'Calculate ₹30 × 2 and pick the correct price below.',
    ],
    isScrap: true,
  },
];

export const Page14: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page14Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [subStepByIdx, setSubStepByIdx] = useState<Record<number, number>>({});
  const [stepDone, setStepDone] = useState<Record<number, boolean>>({});
  const [multByStep, setMultByStep] = useState<Record<number, number>>({});
  const [selectedOptByStep, setSelectedOptByStep] = useState<Record<number, RateOption | null>>({});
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

  const current = RATE_STEPS[stepIdx];
  const verified = Boolean(stepDone[stepIdx]);
  const subStep = verified ? TOTAL_P14_STEPS - 1 : (subStepByIdx[stepIdx] ?? 0);
  const mult = multByStep[stepIdx] ?? current.targetMult;
  const selectedOpt = selectedOptByStep[stepIdx] ?? null;

  const setCurrentSubStep = useCallback(
    (nextSub: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_P14_STEPS - 1, nextSub));
      setSubStepByIdx((p) => ({ ...p, [stepIdx]: clamped }));
      if (clamped >= 1) {
        setMultByStep((p) => ({
          ...p,
          [stepIdx]: clamped >= 2 ? current.targetMult : (p[stepIdx] ?? current.targetMult),
        }));
      }
      if (clamped < TOTAL_P14_STEPS - 1) setWrongMsg('');
    },
    [stepIdx, current.targetMult]
  );

  const openStep = useCallback(
    (idx: number) => {
      setStepIdx(idx);
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentStep = useCallback(() => {
    setStepDone((p) => {
      const next = { ...p };
      delete next[stepIdx];
      return next;
    });
    setSubStepByIdx((p) => ({ ...p, [stepIdx]: 0 }));
    setMultByStep((p) => {
      const next = { ...p };
      delete next[stepIdx];
      return next;
    });
    setSelectedOptByStep((p) => ({ ...p, [stepIdx]: null }));
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, [stepIdx]);

  const resetAllPage14 = useCallback(() => {
    setStepIdx(0);
    setSubStepByIdx({});
    setStepDone({});
    setMultByStep({});
    setSelectedOptByStep({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...RATE_STEPS.map((s, idx) => ({
      key: s.id,
      label: 2 + idx,
      title: `Let Us Do · ${s.tag}`,
      isDone: Boolean(stepDone[idx]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    openStep(slideIdx - 1);
    setStage('play');
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setShowAnswer(true);
      setSubStepByIdx((p) => ({ ...p, [stepIdx]: TOTAL_P14_STEPS - 1 }));
      setMultByStep((p) => ({ ...p, [stepIdx]: current.targetMult }));
      setSelectedOptByStep((p) => ({
        ...p,
        [stepIdx]: { label: current.expectedLabel, value: current.expected },
      }));
      setStepDone((p) => ({ ...p, [stepIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, stepIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-14');
  }, [stage, markCompleted]);

  const handleSelectOption = (opt: RateOption) => {
    if (verified) return;
    setSelectedOptByStep((p) => ({ ...p, [stepIdx]: opt }));
    if (opt.value === current.expected) {
      setWrongMsg('');
      setMultByStep((p) => ({ ...p, [stepIdx]: current.targetMult }));
      setStepDone((p) => ({ ...p, [stepIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setWrongMsg(`Not ${opt.label}. ${current.clue}`);
    }
  };

  const handleNext = useCallback(() => {
    if (!verified) return;
    if (stepIdx < RATE_STEPS.length - 1) openStep(stepIdx + 1);
    else setStage('complete');
  }, [verified, stepIdx, openStep]);

  const isAnswerStep = subStep === TOTAL_P14_STEPS - 1;

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'play') {
        if (subStep < TOTAL_P14_STEPS - 1) {
          setCurrentSubStep(subStep + 1);
        } else if (verified) {
          if (Date.now() - wonAtRef.current < 800) return;
          handleNext();
        }
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('play');
      else if (stage === 'play') {
        if (subStep > 0 && !verified) setCurrentSubStep(subStep - 1);
        else if (stepIdx > 0) openStep(stepIdx - 1);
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
                left={<PdfStageLabel section="Let Us Do" point="Intro" detail="Double Number Lines" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage14();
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
                  Double Number Lines &amp;{' '}
                  <span className="text-blue-600">Nitesh&apos;s Scrap Cart</span>
                </>
              }
              description="Scale rice sacks, tomato crates, and Nitesh's scrap cart loads step by step on a double number line, then pick the matching amount."
              ctaLabel="Start Double Lines"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p14-${stepIdx}`}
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
                  <div className="flex items-center gap-2 min-w-0">
                    {current.isScrap && <Bike size={18} className="text-amber-600 shrink-0" />}
                    <PdfStageLabel section="Let Us Do" point={current.tag} />
                  </div>
                }
                slides={allSlides}
                activeIndex={1 + stepIdx}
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
                      onClick={resetCurrentStep}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[2rem] font-bold text-slate-900 tracking-tight leading-snug">
                {current.prompt}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-base" data-no-tap="true">
                {showClue && (
                  <div className="px-4 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {current.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-4 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{current.expectedLabel}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Full-Width Center Stage */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-3 py-2 max-w-6xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <DoubleLineVisualStage
                  stepId={current.id}
                  subStep={subStep}
                  onSubStepChange={setCurrentSubStep}
                  topBaseVal={current.topBaseVal}
                  topUnit={current.topUnit}
                  botBaseVal={current.botBaseVal}
                  botPrefix={current.botPrefix}
                  botSuffix={current.botSuffix}
                  mult={mult}
                  targetMult={current.targetMult}
                  multChoices={current.multChoices}
                  onSelectMult={(m) => setMultByStep((p) => ({ ...p, [stepIdx]: m }))}
                  breakdownTitle={current.breakdownTitle}
                  breakdownParts={current.breakdownParts}
                  breakdownCombineExpr={current.breakdownCombineExpr}
                  selectedLabel={verified ? current.expectedLabel : selectedOpt?.label ?? null}
                  verified={verified}
                  isWrong={!verified && !!wrongMsg}
                />
              </div>

              {/* 4 Large Clickable Answer Options (Revealed on Final Step) */}
              {isAnswerStep && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5"
                >
                  {current.options.map((opt) => {
                    const selected = selectedOpt?.label === opt.label;
                    const isRight = verified && opt.value === current.expected;
                    const isWrongPick = !verified && selected && !!wrongMsg;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={verified}
                        onClick={() => handleSelectOption(opt)}
                        className={`py-3.5 px-4 rounded-2xl border-2 text-xl sm:text-2xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap flex items-center justify-center gap-2 ${
                          isRight
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                            : isWrongPick
                            ? 'bg-rose-50 border-rose-400 text-rose-900'
                            : selected
                            ? 'bg-blue-50 border-blue-600 text-blue-950'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isRight && <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </div>

            <div
              className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4"
              data-no-tap="true"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {!isAnswerStep ? (
                  <span className="text-base sm:text-lg font-medium text-slate-600">
                    {current.stepCaptions[subStep]}
                  </span>
                ) : wrongMsg && !verified ? (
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
                    {current.stepCaptions[3]}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {subStep > 0 && !verified && (
                  <button
                    type="button"
                    onClick={() => setCurrentSubStep(subStep - 1)}
                    className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm sm:text-base cursor-pointer transition-colors"
                  >
                    Previous
                  </button>
                )}

                {!isAnswerStep ? (
                  <ActionButton size="md" onClick={() => setCurrentSubStep(subStep + 1)}>
                    Next Step
                  </ActionButton>
                ) : (
                  <ActionButton size="md" disabled={!verified} onClick={handleNext}>
                    {stepIdx < RATE_STEPS.length - 1 ? 'Next Problem' : 'Finish'}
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
              Double Number Line <span className="text-emerald-600">Mastered!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              8 people = 1,000 g rice · 10 kg tomatoes = ₹146 · plus all 3 scrap cart purchases solved.
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 mb-7 overflow-hidden">
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">4(a) Newspaper (16 kg)</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">₹128</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">4(b) Iron (20 kg)</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">₹400</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">4(c) Plastic (10 kg)</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">₹60</span>
              </div>
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage14();
                  setIntroVisited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Measuring Capacity
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
