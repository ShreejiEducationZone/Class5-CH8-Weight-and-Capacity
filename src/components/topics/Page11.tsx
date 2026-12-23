import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Apple,
  BookOpen,
  CheckCircle2,
  Eye,
  Lightbulb,
  Mountain,
  RotateCcw,
  ShoppingBag,
  Truck,
  Utensils,
  Wheat,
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
  Page11StepVisual,
  ProblemVisualItem,
  TOTAL_PROBLEM_STEPS,
} from '../ui/Page11Visuals';

type Page11Stage = 'intro' | 'play' | 'complete';

interface WordProblem extends ProblemVisualItem {
  num: number;
  title: string;
  prompt: string;
  options: string[];
  clue: string;
  worked: string;
  stepCaptions: [string, string, string, string];
}

const PROBLEMS: WordProblem[] = [
  {
    id: 'q1',
    num: 1,
    title: 'Restaurant Onions',
    mode: 'add',
    parts: ['5 kg 200 g', '8 kg 900 g', '12 kg 600 g'],
    addTerms: [
      { kg: 5, g: 200 },
      { kg: 8, g: 900 },
      { kg: 12, g: 600 },
    ],
    prompt:
      'A restaurant owner uses 5 kg 200 g, 8 kg 900 g, and 12 kg 600 g of onions over 3 days. What is the total weight used?',
    answerLabel: '26 kg 700 g',
    options: ['25 kg 700 g', '26 kg 700 g', '26 kg 500 g', '27 kg 700 g'],
    clue: '25 kg + 1 kg = 26 kg, and 700 g stays on the grams side.',
    worked: '25 kg + 1 kg 700 g = 26 kg 700 g',
    stepCaptions: [
      'Step 1 of 4: Line up all three onion weights to add together.',
      'Step 2 of 4: Group kilograms (25 kg) and grams (1,700 g = 1 kg + 700 g).',
      'Step 3 of 4: Carry 1 kg over from grams to 25 kg.',
      'Combine 25 kg + 1 kg with 700 g and choose the total weight below.',
    ],
  },
  {
    id: 'q2',
    num: 2,
    title: "Aarav's Apple Baskets",
    mode: 'add',
    parts: ['2 kg 100 g', '3 kg 950 g'],
    addTerms: [
      { kg: 2, g: 100 },
      { kg: 3, g: 950 },
    ],
    prompt:
      'Aarav lifts two baskets of apples weighing 2 kg 100 g and 3 kg 950 g. What total weight does he lift?',
    answerLabel: '6 kg 50 g',
    options: ['5 kg 50 g', '6 kg 500 g', '6 kg 50 g', '6 kg 150 g'],
    clue: '5 kg + 1 kg = 6 kg, with 50 g remaining.',
    worked: '5 kg + 1 kg 50 g = 6 kg 50 g',
    stepCaptions: [
      'Step 1 of 4: Put both apple baskets together to add.',
      'Step 2 of 4: Group kilograms (5 kg) and grams (1,050 g = 1 kg + 50 g).',
      'Step 3 of 4: Carry 1 kg over to 5 kg.',
      'Add 5 kg + 1 kg with 50 g and choose the matching answer below.',
    ],
  },
  {
    id: 'q3',
    num: 3,
    title: 'Sand Sack',
    mode: 'sub',
    parts: ['10 kg total', '− 4 kg 500 g used'],
    subTerms: { aKg: 10, aG: 0, bKg: 4, bG: 500, needsBorrow: true },
    prompt:
      '4 kg 500 g of sand is used from a 10 kg sack. How much sand is left in the sack?',
    answerLabel: '5 kg 500 g',
    options: ['6 kg 500 g', '5 kg 500 g', '5 kg 400 g', '4 kg 500 g'],
    clue: 'Subtract 9 kg − 4 kg = 5 kg and 1,000 g − 500 g = 500 g.',
    worked: '9 kg 1,000 g − 4 kg 500 g = 5 kg 500 g',
    stepCaptions: [
      'Step 1 of 4: Set up 10 kg − 4 kg 500 g.',
      'Step 2 of 4: Grams start at 0 g, so we must borrow 1 kg.',
      'Step 3 of 4: Borrow 1 kg (= 1,000 g) so 10 kg becomes 9 kg 1,000 g.',
      'Subtract 9 kg − 4 kg and 1,000 g − 500 g, then pick your answer below.',
    ],
  },
  {
    id: 'q4',
    num: 4,
    title: 'Rice Sack Leftover',
    mode: 'sub',
    parts: ['9 kg 750 g start', '− 3 kg 700 g left'],
    subTerms: { aKg: 9, aG: 750, bKg: 3, bG: 700, needsBorrow: false },
    prompt:
      'A rice sack weighed 9 kg 750 g. After some rice was used, it weighs 3 kg 700 g. How much rice was used?',
    answerLabel: '6 kg 50 g',
    options: ['6 kg 500 g', '5 kg 50 g', '6 kg 50 g', '6 kg 150 g'],
    clue: '9 − 3 = 6 kg, and 750 − 700 = 50 g.',
    worked: '9 kg 750 g − 3 kg 700 g = 6 kg 50 g',
    stepCaptions: [
      'Step 1 of 4: Set up 9 kg 750 g − 3 kg 700 g.',
      'Step 2 of 4: Compare grams — 750 g ≥ 700 g, so no borrow needed.',
      'Step 3 of 4: Subtract kilograms (9 − 3) and grams (750 − 700) directly.',
      'Find 9 kg − 3 kg and 750 g − 700 g, then select your answer below.',
    ],
  },
  {
    id: 'q5',
    num: 5,
    title: 'Delivery Truck Supplies',
    mode: 'add',
    parts: ['17 kg 900 g morning', '12 kg 700 g afternoon'],
    addTerms: [
      { kg: 17, g: 900 },
      { kg: 12, g: 700 },
    ],
    prompt:
      'A truck delivered 17 kg 900 g of supplies in the morning and 12 kg 700 g in the afternoon. Total supplies delivered?',
    answerLabel: '30 kg 600 g',
    options: ['29 kg 600 g', '30 kg 600 g', '30 kg 400 g', '31 kg 600 g'],
    clue: '29 kg + 1 kg = 30 kg, with 600 g remaining.',
    worked: '29 kg + 1 kg 600 g = 30 kg 600 g',
    stepCaptions: [
      'Step 1 of 4: Line up morning and afternoon deliveries to add.',
      'Step 2 of 4: Add kg (17 + 12 = 29 kg) and g (900 + 700 = 1,600 g).',
      'Step 3 of 4: Split 1,600 g = 1 kg + 600 g and carry 1 kg to 29 kg.',
      'Add 29 kg + 1 kg with 600 g and choose the matching total below.',
    ],
  },
  {
    id: 'q6',
    num: 6,
    title: 'Box of Books',
    mode: 'sub',
    parts: ['14 kg 750 g full', '− 10 kg 500 g left'],
    subTerms: { aKg: 14, aG: 750, bKg: 10, bG: 500, needsBorrow: false },
    prompt:
      'A box of books weighs 14 kg 750 g. After removing some books, it weighs 10 kg 500 g. Weight of removed books?',
    answerLabel: '4 kg 250 g',
    options: ['4 kg 250 g', '4 kg 500 g', '3 kg 250 g', '5 kg 250 g'],
    clue: '14 − 10 = 4 kg, and 750 − 500 = 250 g.',
    worked: '14 kg 750 g − 10 kg 500 g = 4 kg 250 g',
    stepCaptions: [
      'Step 1 of 4: Set up 14 kg 750 g − 10 kg 500 g.',
      'Step 2 of 4: Compare grams — 750 g ≥ 500 g, no borrow needed.',
      'Step 3 of 4: Subtract kilograms (14 − 10) and grams (750 − 500).',
      'Calculate both columns and select the removed books weight below.',
    ],
  },
  {
    id: 'q7',
    num: 7,
    title: 'Gurdwara Community Kitchen',
    mode: 'twostep',
    parts: ['65 kg bought', '− 42 kg 275 g used', '+ 52 kg 500 g added'],
    twoStep: {
      startKg: 65,
      usedKg: 42,
      usedG: 275,
      leftKg: 22,
      leftG: 725,
      addedKg: 52,
      addedG: 500,
    },
    prompt:
      '65 kg of flour was purchased. 42 kg 275 g was used for langar. Next day, 52 kg 500 g more was bought. Total flour available now?',
    answerLabel: '75 kg 225 g',
    options: ['74 kg 225 g', '75 kg 725 g', '75 kg 225 g', '76 kg 225 g'],
    clue: '74 kg + 1 kg = 75 kg, with 225 g left on the grams side.',
    worked: '22 kg 725 g + 52 kg 500 g = 75 kg 225 g',
    stepCaptions: [
      'Step 1 of 4: See the two-part story — first subtract used flour, then add new flour.',
      'Step 2 of 4: Borrow 1 kg from 65 kg → 64 kg 1,000 g − 42 kg 275 g = 22 kg 725 g left.',
      'Step 3 of 4: Add 52 kg 500 g → 74 kg and 1,225 g, carrying +1 kg to 74 kg.',
      'Add 74 kg + 1 kg with 225 g and choose the total flour below.',
    ],
  },
];

const ProblemIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'q1':
      return <Utensils size={16} className="text-blue-600" />;
    case 'q2':
      return <Apple size={16} className="text-rose-600" />;
    case 'q3':
      return <Mountain size={16} className="text-amber-600" />;
    case 'q4':
      return <ShoppingBag size={16} className="text-emerald-600" />;
    case 'q5':
      return <Truck size={16} className="text-blue-600" />;
    case 'q6':
      return <BookOpen size={16} className="text-indigo-600" />;
    default:
      return <Wheat size={16} className="text-amber-600" />;
  }
};

export const Page11: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page11Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [qIdx, setQIdx] = useState<number>(0);
  const [stepByQ, setStepByQ] = useState<Record<number, number>>({});
  const [qDone, setQDone] = useState<Record<number, boolean>>({});
  const [selectedOptByQ, setSelectedOptByQ] = useState<Record<number, string | null>>({});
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

  const current = PROBLEMS[qIdx];
  const verified = Boolean(qDone[qIdx]);
  const currentStep = verified ? TOTAL_PROBLEM_STEPS - 1 : (stepByQ[qIdx] ?? 0);
  const selectedOpt = selectedOptByQ[qIdx] ?? null;

  const setCurrentStep = useCallback(
    (nextStep: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_PROBLEM_STEPS - 1, nextStep));
      setStepByQ((p) => ({ ...p, [qIdx]: clamped }));
      if (clamped < TOTAL_PROBLEM_STEPS - 1) {
        setWrongMsg('');
      }
    },
    [qIdx]
  );

  const openQuestion = useCallback(
    (idx: number) => {
      setQIdx(idx);
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentQuestion = useCallback(() => {
    setQDone((p) => {
      const next = { ...p };
      delete next[qIdx];
      return next;
    });
    setStepByQ((p) => ({ ...p, [qIdx]: 0 }));
    setSelectedOptByQ((p) => ({ ...p, [qIdx]: null }));
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, [qIdx]);

  const resetAllPage11 = useCallback(() => {
    setQIdx(0);
    setStepByQ({});
    setQDone({});
    setSelectedOptByQ({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...PROBLEMS.map((p, idx) => ({
      key: p.id,
      label: 2 + idx,
      title: `Let Us Do · Q${p.num} · ${p.title}`,
      isDone: Boolean(qDone[idx]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    openQuestion(slideIdx - 1);
    setStage('play');
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setShowAnswer(true);
      setStepByQ((p) => ({ ...p, [qIdx]: TOTAL_PROBLEM_STEPS - 1 }));
      setSelectedOptByQ((p) => ({ ...p, [qIdx]: current.answerLabel }));
      setQDone((p) => ({ ...p, [qIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, qIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-11');
  }, [stage, markCompleted]);

  const handleSelectOption = (opt: string) => {
    if (verified) return;
    setSelectedOptByQ((p) => ({ ...p, [qIdx]: opt }));
    if (opt === current.answerLabel) {
      setWrongMsg('');
      setQDone((p) => ({ ...p, [qIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setWrongMsg(`Not quite! ${current.clue}`);
    }
  };

  const handleNextStory = useCallback(() => {
    if (!verified) return;
    if (qIdx < PROBLEMS.length - 1) openQuestion(qIdx + 1);
    else setStage('complete');
  }, [verified, qIdx, openQuestion]);

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'play') {
        if (currentStep < TOTAL_PROBLEM_STEPS - 1) {
          setCurrentStep(currentStep + 1);
        } else if (verified) {
          if (Date.now() - wonAtRef.current < 800) return;
          handleNextStory();
        }
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('play');
      else if (stage === 'play') {
        if (currentStep > 0 && !verified) setCurrentStep(currentStep - 1);
        else if (qIdx > 0) openQuestion(qIdx - 1);
        else setStage('intro');
      } else if (stage === 'intro') prevTopic();
    }
  );

  const isAnswerStep = currentStep === TOTAL_PROBLEM_STEPS - 1;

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
                left={<PdfStageLabel section="Let Us Do" point="Intro" detail="7 Word Problems" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage11();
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
                  Let Us Do: <span className="text-blue-600">7 Real-Life Stories</span>
                </>
              }
              description="Follow each weight story step by step — see how kilograms and grams combine or borrow, then choose the matching answer."
              ctaLabel="Start Story #1"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p11-${qIdx}`}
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
                    <ProblemIcon id={current.id} />
                    <PdfStageLabel
                      section="Let Us Do"
                      point={`Q${current.num}`}
                      detail={current.title}
                    />
                  </div>
                }
                slides={allSlides}
                activeIndex={1 + qIdx}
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
                      onClick={resetCurrentQuestion}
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
                    Answer: <strong>{current.answerLabel}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Step-by-Step Visual + Options on Final Step */}
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-2 max-w-4xl mx-auto w-full">
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <Page11StepVisual
                  problem={current}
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
                    const verifiedRight = verified && opt === current.answerLabel;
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

            {/* Bottom Dock */}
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
                    <span>Correct! {current.worked}.</span>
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
                    onClick={handleNextStory}
                  >
                    {qIdx < PROBLEMS.length - 1 ? 'Next Story' : 'Finish'}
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
            className="flex-1 min-h-0 flex flex-col items-center justify-center text-center max-w-4xl mx-auto"
          >
            <div className="mb-3">
              <Mascot3D mood="dance" width={118} height={126} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2">
              All 7 Stories <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-base text-slate-600 mb-5">
              You solved all 7 weight word problems cleanly.
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-x divide-y divide-slate-200 mb-7 overflow-hidden text-left">
              {PROBLEMS.map((p) => (
                <div key={p.id} className="p-3.5">
                  <div className="text-sm font-medium text-slate-500">
                    Q{p.num} · {p.title}
                  </div>
                  <div className="text-base font-bold text-emerald-700 mt-1 tabular-nums">
                    {p.answerLabel}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage11();
                  setIntroVisited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Multiply &amp; Divide Weight
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
