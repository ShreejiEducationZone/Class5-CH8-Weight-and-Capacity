import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  ChallengeVisualData,
  Page12ChallengeVisual,
  Page12ExampleVisual,
  TOTAL_CHALLENGE_STEPS,
  TOTAL_EXAMPLE_STEPS,
} from '../ui/Page12Visuals';

type Page12Stage = 'intro' | 'ex1' | 'ex2' | 'play' | 'complete';

interface MulDivChallenge extends ChallengeVisualData {
  prompt: string;
  options: string[];
  clue: string;
  explanation: string;
  stepCaptions: [string, string, string, string];
  isBonus?: boolean;
}

const EX1_CAPTIONS: string[] = [
  'Step 1 of 4: Each potato sack weighs 10 kg 500 g — multiply by 4 sacks.',
  'Step 2 of 4: Multiply kg (4 × 10 kg = 40 kg) and g (4 × 500 g = 2,000 g = 2 kg).',
  'Step 3 of 4: Carry 2 kg over from grams to 40 kg.',
  'Step 4 of 4: 40 kg + 2 kg = 42 kg total!',
];

const EX2_CAPTIONS: string[] = [
  'Step 1 of 4: Share 4 kg 800 g of nuts equally into 4 boxes.',
  'Step 2 of 4: Divide kg (4 kg ÷ 4 = 1 kg) and g (800 g ÷ 4 = 200 g).',
  'Step 3 of 4: Each box holds 1 kg 200 g.',
  'Step 4 of 4: Convert 1 kg 200 g into grams → 1,200 g per box!',
];

const CHALLENGES: MulDivChallenge[] = [
  {
    id: 'c1',
    mode: 'multiply',
    prompt: 'A farmer has 4 sacks of potatoes. Each sack weighs 10 kg 500 g. What is the total weight?',
    visualCount: 4,
    unitKg: 10,
    unitG: 500,
    unitLabel: '10 kg 500 g',
    options: ['40 kg 500 g', '42 kg', '41 kg 500 g', '44 kg'],
    answer: '42 kg',
    clue: '40 kg + 2 kg = 42 kg (with 0 g left).',
    explanation: '4 × 10 kg = 40 kg, and 4 × 500 g = 2,000 g = 2 kg → 42 kg.',
    stepCaptions: [
      'Step 1 of 4: Line up 4 potato sacks of 10 kg 500 g each.',
      'Step 2 of 4: Multiply kg (4 × 10 = 40 kg) and g (4 × 500 = 2,000 g = 2 kg).',
      'Step 3 of 4: Carry 2 kg over to 40 kg.',
      'Add 40 kg + 2 kg and pick the total weight below.',
    ],
  },
  {
    id: 'c2',
    mode: 'divide',
    divMethod: 'toGrams',
    prompt: 'A box of nuts weighing 4 kg 800 g is equally shared into 4 smaller boxes. Weight of each box in grams?',
    visualCount: 4,
    unitKg: 4,
    unitG: 800,
    unitLabel: '4 kg 800 g ÷ 4',
    options: ['1,020 g', '800 g', '1,200 g', '1,400 g'],
    answer: '1,200 g',
    clue: 'Divide 4,800 g by 4 (4,000 ÷ 4 = 1,000 g and 800 ÷ 4 = 200 g).',
    explanation: '4,800 g ÷ 4 = 1,200 g (1 kg 200 g in each box).',
    stepCaptions: [
      'Step 1 of 4: Share 4 kg 800 g across 4 smaller boxes.',
      'Step 2 of 4: Convert 4 kg 800 g into grams → 4,800 g.',
      'Step 3 of 4: Divide 4,800 g equally into 4 boxes.',
      'Calculate 4,800 g ÷ 4 and choose the weight of each box below.',
    ],
  },
  {
    id: 'c3',
    mode: 'multiply',
    prompt: 'Each wheat sack weighs 6 kg 250 g. What is the total weight of 4 such sacks?',
    visualCount: 4,
    unitKg: 6,
    unitG: 250,
    unitLabel: '6 kg 250 g',
    options: ['24 kg 250 g', '25 kg', '26 kg', '24 kg 500 g'],
    answer: '25 kg',
    clue: '24 kg + 1 kg = 25 kg (with 0 g left).',
    explanation: '4 × 6 kg = 24 kg, and 4 × 250 g = 1,000 g = 1 kg → 25 kg.',
    stepCaptions: [
      'Step 1 of 4: Put 4 wheat sacks of 6 kg 250 g together.',
      'Step 2 of 4: Multiply kg (4 × 6 = 24 kg) and g (4 × 250 = 1,000 g = 1 kg).',
      'Step 3 of 4: Carry 1 kg over to 24 kg.',
      'Add 24 kg + 1 kg and pick the total weight below.',
    ],
    isBonus: true,
  },
  {
    id: 'c4',
    mode: 'divide',
    divMethod: 'separate',
    prompt: '9 kg 600 g of sweets are packed equally into 3 boxes. How much does each box weigh?',
    visualCount: 3,
    unitKg: 9,
    unitG: 600,
    unitLabel: '9 kg 600 g ÷ 3',
    options: ['3 kg 600 g', '2 kg 300 g', '3 kg 300 g', '3 kg 200 g'],
    answer: '3 kg 200 g',
    clue: '9 kg ÷ 3 = 3 kg and 600 g ÷ 3 = 200 g.',
    explanation: '9 kg ÷ 3 = 3 kg and 600 g ÷ 3 = 200 g → 3 kg 200 g.',
    stepCaptions: [
      'Step 1 of 4: Share 9 kg 600 g of sweets equally across 3 boxes.',
      'Step 2 of 4: Split into kg (9 kg ÷ 3) and g (600 g ÷ 3).',
      'Step 3 of 4: Divide each column separately by 3.',
      'Find (9 kg ÷ 3) and (600 g ÷ 3) and choose the answer below.',
    ],
    isBonus: true,
  },
  {
    id: 'c5',
    mode: 'multiply',
    prompt: '5 boxes of mangoes weigh 3 kg 400 g each. What is the total weight?',
    visualCount: 5,
    unitKg: 3,
    unitG: 400,
    unitLabel: '3 kg 400 g',
    options: ['15 kg 400 g', '16 kg', '17 kg', '18 kg'],
    answer: '17 kg',
    clue: '15 kg + 2 kg = 17 kg.',
    explanation: '5 × 3 kg = 15 kg, and 5 × 400 g = 2,000 g = 2 kg → 17 kg.',
    stepCaptions: [
      'Step 1 of 4: Put 5 mango boxes of 3 kg 400 g together.',
      'Step 2 of 4: Multiply kg (5 × 3 = 15 kg) and g (5 × 400 = 2,000 g = 2 kg).',
      'Step 3 of 4: Carry 2 kg over to 15 kg.',
      'Add 15 kg + 2 kg and select the matching total below.',
    ],
    isBonus: true,
  },
  {
    id: 'c6',
    mode: 'divide',
    divMethod: 'toGrams',
    prompt: '6 kg 300 g of almonds are split equally into 7 jars. Weight of each jar in grams?',
    visualCount: 7,
    unitKg: 6,
    unitG: 300,
    unitLabel: '6,300 g ÷ 7',
    options: ['800 g', '900 g', '1,100 g', '700 g'],
    answer: '900 g',
    clue: '63 ÷ 7 = 9, so 6,300 g ÷ 7 = 900 g.',
    explanation: '6 kg 300 g = 6,300 g. And 6,300 ÷ 7 = 900 g.',
    stepCaptions: [
      'Step 1 of 4: Share 6 kg 300 g equally into 7 jars.',
      'Step 2 of 4: Convert 6 kg 300 g into grams → 6,300 g.',
      'Step 3 of 4: Divide 6,300 g equally by 7 jars.',
      'Calculate 6,300 g ÷ 7 and select each jar’s weight below.',
    ],
    isBonus: true,
  },
];

export const Page12: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page12Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [ex1Step, setEx1Step] = useState<number>(0);
  const [ex2Step, setEx2Step] = useState<number>(0);
  const [ex1Visited, setEx1Visited] = useState<boolean>(false);
  const [ex2Visited, setEx2Visited] = useState<boolean>(false);

  // Challenges state (per-slide step & option preserved)
  const [cIdx, setCIdx] = useState<number>(0);
  const [stepByIdx, setStepByIdx] = useState<Record<number, number>>({});
  const [cDone, setCDone] = useState<Record<number, boolean>>({});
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

  const current = CHALLENGES[cIdx];
  const verified = Boolean(cDone[cIdx]);
  const currentStep = verified ? TOTAL_CHALLENGE_STEPS - 1 : (stepByIdx[cIdx] ?? 0);
  const selectedOpt = selectedOptByIdx[cIdx] ?? null;

  const setCurrentStep = useCallback(
    (nextStep: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_CHALLENGE_STEPS - 1, nextStep));
      setStepByIdx((p) => ({ ...p, [cIdx]: clamped }));
      if (clamped < TOTAL_CHALLENGE_STEPS - 1) setWrongMsg('');
    },
    [cIdx]
  );

  const openChallenge = useCallback(
    (idx: number) => {
      setCIdx(idx);
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentChallenge = () => {
    setCDone((p) => {
      const next = { ...p };
      delete next[cIdx];
      return next;
    });
    setStepByIdx((p) => ({ ...p, [cIdx]: 0 }));
    setSelectedOptByIdx((p) => ({ ...p, [cIdx]: null }));
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetAllPage12 = () => {
    setEx1Step(0);
    setEx2Step(0);
    setEx1Visited(false);
    setEx2Visited(false);
    setCIdx(0);
    setStepByIdx({});
    setCDone({});
    setSelectedOptByIdx({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    {
      key: 'ex1',
      label: 2,
      title: 'Example 1 · Multiply (4 Sacks)',
      isDone: ex1Visited || ex1Step >= TOTAL_EXAMPLE_STEPS - 1,
    },
    {
      key: 'ex2',
      label: 3,
      title: 'Example 2 · Divide (4 Boxes)',
      isDone: ex2Visited || ex2Step >= TOTAL_EXAMPLE_STEPS - 1,
    },
    ...CHALLENGES.map((ch, idx) => ({
      key: ch.id,
      label: 4 + idx,
      title: ch.isBonus
        ? `Bonus ${idx - 1} · ${ch.mode === 'multiply' ? 'Multiply' : 'Divide'}`
        : `Example ${idx + 1} Check`,
      isBonus: ch.isBonus,
      isDone: Boolean(cDone[idx]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    if (slideIdx === 1) {
      setStage('ex1');
      return;
    }
    setEx1Visited(true);
    if (slideIdx === 2) {
      setStage('ex2');
      return;
    }
    setEx2Visited(true);
    openChallenge(slideIdx - 3);
    setStage('play');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'ex1') setEx1Step(TOTAL_EXAMPLE_STEPS - 1);
    else if (stage === 'ex2') setEx2Step(TOTAL_EXAMPLE_STEPS - 1);
    else if (stage === 'play') {
      setStepByIdx((p) => ({ ...p, [cIdx]: TOTAL_CHALLENGE_STEPS - 1 }));
      setSelectedOptByIdx((p) => ({ ...p, [cIdx]: current.answer }));
      setCDone((p) => ({ ...p, [cIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, cIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-12');
  }, [stage, markCompleted]);

  const handleSelectOption = (opt: string) => {
    if (verified) return;
    setSelectedOptByIdx((p) => ({ ...p, [cIdx]: opt }));
    if (opt === current.answer) {
      setWrongMsg('');
      setCDone((p) => ({ ...p, [cIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setWrongMsg(`Not "${opt}". ${current.clue}`);
    }
  };

  const handleNextChallenge = () => {
    if (!verified) return;
    if (cIdx < CHALLENGES.length - 1) openChallenge(cIdx + 1);
    else setStage('complete');
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'ex1') {
        if (ex1Step < TOTAL_EXAMPLE_STEPS - 1) setEx1Step((s) => s + 1);
        else jumpToSlide(2);
      } else if (stage === 'ex2') {
        if (ex2Step < TOTAL_EXAMPLE_STEPS - 1) setEx2Step((s) => s + 1);
        else jumpToSlide(3);
      } else if (stage === 'play') {
        if (currentStep < TOTAL_CHALLENGE_STEPS - 1) {
          setCurrentStep(currentStep + 1);
        } else if (verified) {
          if (Date.now() - wonAtRef.current < 800) return;
          handleNextChallenge();
        }
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(allSlides.length - 1);
      else if (stage === 'play') {
        if (currentStep > 0 && !verified) setCurrentStep(currentStep - 1);
        else if (cIdx > 0) openChallenge(cIdx - 1);
        else jumpToSlide(2);
      } else if (stage === 'ex2') {
        if (ex2Step > 0) setEx2Step((s) => s - 1);
        else jumpToSlide(1);
      } else if (stage === 'ex1') {
        if (ex1Step > 0) setEx1Step((s) => s - 1);
        else jumpToSlide(0);
      } else if (stage === 'intro') prevTopic();
    }
  );

  const isAnswerStep = currentStep === TOTAL_CHALLENGE_STEPS - 1;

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
                left={<PdfStageLabel section="More Operations on Weight" point="Intro" detail="Multiply & Divide" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage12();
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
                  More Operations: <span className="text-blue-600">Multiply &amp; Divide</span>
                </>
              }
              description={
                <>
                  Follow step by step how to multiply (<strong className="whitespace-nowrap text-slate-900">4 × 10 kg 500 g</strong>) and divide (<strong className="whitespace-nowrap text-slate-900">4 kg 800 g ÷ 4</strong>), then solve 6 problems.
                </>
              }
              ctaLabel="Start Example 1"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'ex1' && (
          <motion.div
            key="ex1"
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
                    section="More Operations on Weight"
                    point="Example 1 (Potatoes)"
                    detail="Multiply"
                  />
                }
                slides={allSlides}
                activeIndex={1}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setEx1Step(0);
                      setEx1Visited(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
                4 sacks of potatoes weigh 10 kg 500 g each. How do we find the total weight?
              </h2>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center py-2">
              <Page12ExampleVisual
                mode="multiply"
                step={ex1Step}
                onStepChange={setEx1Step}
              />
            </div>

            <div
              className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4"
              data-no-tap="true"
            >
              <span className="text-base sm:text-lg font-medium text-slate-600 min-w-0">
                {EX1_CAPTIONS[ex1Step]}
              </span>

              <div className="flex items-center gap-2.5 shrink-0">
                {ex1Step > 0 && (
                  <button
                    type="button"
                    onClick={() => setEx1Step((s) => Math.max(0, s - 1))}
                    className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm sm:text-base cursor-pointer transition-colors"
                  >
                    Previous
                  </button>
                )}
                <ActionButton
                  size="md"
                  onClick={() => {
                    if (ex1Step < TOTAL_EXAMPLE_STEPS - 1) {
                      setEx1Step((s) => Math.min(TOTAL_EXAMPLE_STEPS - 1, s + 1));
                    } else {
                      jumpToSlide(2);
                    }
                  }}
                >
                  {ex1Step < TOTAL_EXAMPLE_STEPS - 1 ? 'Next Step' : 'Next: Example 2'}
                </ActionButton>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'ex2' && (
          <motion.div
            key="ex2"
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
                    section="More Operations on Weight"
                    point="Example 2 (Nuts)"
                    detail="Divide"
                  />
                }
                slides={allSlides}
                activeIndex={2}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setEx2Step(0);
                      setEx2Visited(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
                4 kg 800 g of nuts are shared equally into 4 boxes. How much in each box?
              </h2>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center py-2">
              <Page12ExampleVisual
                mode="divide"
                step={ex2Step}
                onStepChange={setEx2Step}
              />
            </div>

            <div
              className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4"
              data-no-tap="true"
            >
              <span className="text-base sm:text-lg font-medium text-slate-600 min-w-0">
                {EX2_CAPTIONS[ex2Step]}
              </span>

              <div className="flex items-center gap-2.5 shrink-0">
                {ex2Step > 0 && (
                  <button
                    type="button"
                    onClick={() => setEx2Step((s) => Math.max(0, s - 1))}
                    className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm sm:text-base cursor-pointer transition-colors"
                  >
                    Previous
                  </button>
                )}
                <ActionButton
                  size="md"
                  onClick={() => {
                    if (ex2Step < TOTAL_EXAMPLE_STEPS - 1) {
                      setEx2Step((s) => Math.min(TOTAL_EXAMPLE_STEPS - 1, s + 1));
                    } else {
                      jumpToSlide(3);
                    }
                  }}
                >
                  {ex2Step < TOTAL_EXAMPLE_STEPS - 1 ? 'Next Step' : 'Solve Questions'}
                </ActionButton>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p12-${cIdx}`}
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
                    section="More Operations on Weight"
                    point={current.isBonus ? undefined : cIdx === 0 ? 'Example 1 Check' : 'Example 2 Check'}
                    isBonus={current.isBonus}
                    bonusNumber={current.isBonus ? cIdx - 1 : undefined}
                    detail={current.mode === 'multiply' ? 'Multiply Groups' : 'Equal Sharing (Divide)'}
                  />
                }
                slides={allSlides}
                activeIndex={3 + cIdx}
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
                      onClick={resetCurrentChallenge}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-snug">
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

            {/* Open Step-by-Step Visual + Options on Final Step */}
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-2 max-w-4xl mx-auto w-full">
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <Page12ChallengeVisual
                  challenge={current}
                  step={currentStep}
                  verified={verified}
                  onStepChange={setCurrentStep}
                />
              </div>

              {isAnswerStep && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5"
                  data-no-tap="true"
                >
                  {current.options.map((opt) => {
                    const selected = selectedOpt === opt;
                    const verifiedRight = verified && opt === current.answer;
                    const wrongPick = !verified && !!wrongMsg && selected;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={verified}
                        onClick={() => handleSelectOption(opt)}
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
                        {verifiedRight && (
                          <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                        )}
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
                    {current.stepCaptions[currentStep]}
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
                {currentStep > 0 && !verified && (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(currentStep - 1)}
                    className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm sm:text-base cursor-pointer transition-colors"
                  >
                    Previous
                  </button>
                )}

                {!isAnswerStep ? (
                  <ActionButton
                    size="md"
                    onClick={() => setCurrentStep(currentStep + 1)}
                  >
                    Next Step
                  </ActionButton>
                ) : (
                  <ActionButton
                    size="md"
                    disabled={!verified}
                    onClick={handleNextChallenge}
                  >
                    {cIdx < CHALLENGES.length - 1 ? 'Next Challenge' : 'Finish'}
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
              Multiply &amp; Divide <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              4 potato sacks = <strong>42 kg</strong>, and each nut box = <strong>1,200 g</strong>.
            </p>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage12();
                  setIntroVisited(true);
                  setEx1Visited(true);
                  setEx2Visited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Grocery Store Cost Table
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
