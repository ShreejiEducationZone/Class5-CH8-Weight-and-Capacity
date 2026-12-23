import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Delete,
  Eye,
  Fuel,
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
  AnimatedPetrolMultiply,
  AnimatedPetrolSubtract,
  AnimatedPetrolTotalAdd,
  getTotalPumpSubSteps,
  PETROL_ROWS,
  PumpStepDots,
  VehicleIcon,
} from '../ui/Page19Visuals';

type Page19Stage = 'intro' | 'pump' | 'compare' | 'complete';

interface PumpStep {
  id: string;
  tag: string;
  prompt: string;
  count?: number;
  litresEach?: number;
  expected: number;
  clue: string;
  explanation: string;
  stepCaptions: string[];
}

const PUMP_STEPS: PumpStep[] = [
  {
    id: 'truck',
    tag: 'Row 1 · Trucks',
    prompt: '3 trucks fill 500 L each. What is the total fuel for Trucks?',
    count: 3,
    litresEach: 500,
    expected: 1500,
    clue: 'Multiply 3 × 5 = 15 in the hundreds place → 1,500 L.',
    explanation: '3 × 500 L = 1,500 L.',
    stepCaptions: [
      'Step 1 of 6: 3 trucks each fill 500 L → we need 3 × 500 L.',
      'Step 2 of 6: Line up 500 and × 3 in Th, H, T, O columns.',
      'Step 3 of 6: Multiply the Ones column: 3 × 0 = 0.',
      'Step 4 of 6: Multiply the Tens column: 3 × 0 = 0.',
      'Step 5 of 6: Multiply the Hundreds column: 3 × 5 = ?.',
      'Step 6 of 6: Combine the digits and enter total litres on the keypad.',
    ],
  },
  {
    id: 'bus',
    tag: 'Row 2 · Buses',
    prompt: '6 buses fill 300 L each. What is the total fuel for Buses?',
    count: 6,
    litresEach: 300,
    expected: 1800,
    clue: 'Multiply 6 × 3 = 18 in the hundreds place → 1,800 L.',
    explanation: '6 × 300 L = 1,800 L.',
    stepCaptions: [
      'Step 1 of 6: 6 buses each fill 300 L → we need 6 × 300 L.',
      'Step 2 of 6: Line up 300 and × 6 in Th, H, T, O columns.',
      'Step 3 of 6: Multiply the Ones column: 6 × 0 = 0.',
      'Step 4 of 6: Multiply the Tens column: 6 × 0 = 0.',
      'Step 5 of 6: Multiply the Hundreds column: 6 × 3 = ?.',
      'Step 6 of 6: Combine the digits and enter total litres on the keypad.',
    ],
  },
  {
    id: 'car',
    tag: 'Row 3 · Cars',
    prompt: '10 cars fill 50 L each. What is the total fuel for Cars?',
    count: 10,
    litresEach: 50,
    expected: 500,
    clue: 'Multiplying 50 by 10 shifts digits one place left → 500 L.',
    explanation: '10 × 50 L = 500 L.',
    stepCaptions: [
      'Step 1 of 6: 10 cars each fill 50 L → we need 10 × 50 L.',
      'Step 2 of 6: Line up 50 and × 10 in H, T, O columns.',
      'Step 3 of 6: Put 0 in the Ones column when multiplying by 10.',
      'Step 4 of 6: Multiply Tens: 1 ten × 0 = 0 tens.',
      'Step 5 of 6: Multiply Hundreds: 1 ten × 5 tens = ? hundreds.',
      'Step 6 of 6: Combine the digits and enter total litres on the keypad.',
    ],
  },
  {
    id: 'auto',
    tag: 'Row 4 · Auto Rickshaws',
    prompt: '12 auto rickshaws fill 8 L each. What is the total fuel?',
    count: 12,
    litresEach: 8,
    expected: 96,
    clue: '8 × 2 = 16 (keep 6, carry 1), then (8 × 1) + 1 = 9 → 96 L.',
    explanation: '12 × 8 L = 96 L.',
    stepCaptions: [
      'Step 1 of 6: 12 auto rickshaws each fill 8 L → we need 12 × 8 L.',
      'Step 2 of 6: Line up 12 and × 8 in Tens (T) and Ones (O) columns.',
      'Step 3 of 6: Multiply the Ones column: 8 × 2 = 16.',
      'Step 4 of 6: Keep 6 in Ones and carry +1 ten over to the Tens column.',
      'Step 5 of 6: Multiply Tens and add the carry: (8 × 1) + 1 = ?.',
      'Step 6 of 6: Enter the 2-digit answer (? 6) on the keypad.',
    ],
  },
  {
    id: 'two',
    tag: 'Row 5 · Two-wheelers',
    prompt: '25 two-wheelers fill 5 L each. What is the total fuel?',
    count: 25,
    litresEach: 5,
    expected: 125,
    clue: '5 × 5 = 25 (keep 5, carry 2), then (5 × 2) + 2 = 12 → 125 L.',
    explanation: '25 × 5 L = 125 L.',
    stepCaptions: [
      'Step 1 of 6: 25 two-wheelers each fill 5 L → we need 25 × 5 L.',
      'Step 2 of 6: Line up 25 and × 5 in H, T, O columns.',
      'Step 3 of 6: Multiply the Ones column: 5 × 5 = 25.',
      'Step 4 of 6: Keep 5 in Ones and carry +2 tens over to the Tens column.',
      'Step 5 of 6: Multiply Tens and add the carry: (5 × 2) + 2 = ?.',
      'Step 6 of 6: Enter the complete answer (? ? 5) on the keypad.',
    ],
  },
  {
    id: 'qa',
    tag: 'Question (a)',
    prompt: 'How much more fuel is bought for buses than trucks?',
    expected: 300,
    clue: 'Subtract column by column: 8 − 5 = 3 in Hundreds and 1 − 1 = 0 in Thousands.',
    explanation: '1,800 L − 1,500 L = 300 L.',
    stepCaptions: [
      'Step 1 of 6: Compare 6 Buses (1,800 L) and 3 Trucks (1,500 L).',
      'Step 2 of 6: Line up 1,800 − 1,500 in Th, H, T, O columns.',
      'Step 3 of 6: Subtract Ones: 0 − 0 = 0.',
      'Step 4 of 6: Subtract Tens: 0 − 0 = 0.',
      'Step 5 of 6: Subtract Hundreds (8 − 5 = ?) and Thousands (1 − 1 = 0).',
      'Step 6 of 6: Enter the difference (? 0 0) on the keypad.',
    ],
  },
  {
    id: 'qb',
    tag: 'Question (b)',
    prompt: 'What is the total fuel filled on that day across all 5 vehicles?',
    expected: 4021,
    clue: '2 (carry) + 1 + 1 = 4 in Thousands → 4,021 L.',
    explanation: '1,500 + 1,800 + 500 + 96 + 125 = 4,021 L.',
    stepCaptions: [
      'Step 1 of 7: Gather all 5 vehicle fuel amounts to add together.',
      'Step 2 of 7: Line up all 5 numbers neatly in Th, H, T, O columns.',
      'Step 3 of 7: Add Ones: 6 + 5 = 11 → keep 1, carry +1 to Tens.',
      'Step 4 of 7: Add Tens: 1 + 9 + 2 = 12 → keep 2, carry +1 to Hundreds.',
      'Step 5 of 7: Add Hundreds: 1 + 5 + 8 + 5 + 1 = 20 → keep 0, carry +2 to Thousands.',
      'Step 6 of 7: Add Thousands with the +2 carry: 2 + 1 + 1 = ?.',
      'Step 7 of 7: Enter the final sum (? 0 2 1) on the keypad.',
    ],
  },
];

interface CapComparePair {
  id: string;
  label: string;
  leftText: string;
  rightText: string;
  leftMl: number;
  rightMl: number;
  answer: '<' | '=' | '>';
  explain: string;
  isBonus?: boolean;
}

const CAP_COMPARE: CapComparePair[] = [
  {
    id: 'a',
    label: 'a',
    leftText: '5 L 600 ml',
    rightText: '5,400 ml',
    leftMl: 5600,
    rightMl: 5400,
    answer: '>',
    explain: '5 L 600 ml = 5,600 ml, which is greater than 5,400 ml.',
  },
  {
    id: 'b',
    label: 'b',
    leftText: '10 L 100 ml',
    rightText: '1 L 600 ml',
    leftMl: 10100,
    rightMl: 1600,
    answer: '>',
    explain: '10 L 100 ml (10,100 ml) is much larger than 1 L 600 ml (1,600 ml).',
  },
  {
    id: 'c',
    label: 'c',
    leftText: '190 ml + 800 ml',
    rightText: '800 ml + 109 ml',
    leftMl: 990,
    rightMl: 909,
    answer: '>',
    explain: '190 + 800 = 990 ml, while 800 + 109 = 909 ml → 990 > 909.',
  },
  {
    id: 'd',
    label: 'd',
    leftText: '3 L 600 ml',
    rightText: '3,600 ml',
    leftMl: 3600,
    rightMl: 3600,
    answer: '=',
    explain: '3 L = 3,000 ml, plus 600 ml = 3,600 ml — exact match.',
  },
  {
    id: 'e',
    label: 'e',
    leftText: '4 L 50 ml',
    rightText: '4 L 500 ml',
    leftMl: 4050,
    rightMl: 4500,
    answer: '<',
    explain: '4 L 50 ml = 4,050 ml < 4 L 500 ml = 4,500 ml.',
  },
  {
    id: 'b1',
    label: '6',
    leftText: '7 L 9 ml',
    rightText: '7,090 ml',
    leftMl: 7009,
    rightMl: 7090,
    answer: '<',
    explain: '7 L 9 ml = 7,009 ml < 7,090 ml (7 L 90 ml).',
    isBonus: true,
  },
];

export const Page19: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page19Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: Pump 1-by-1 (slides 2..8) with micro-step place-value flow
  const [pStep, setPStep] = useState<number>(0);
  const [pumpSubStepByIdx, setPumpSubStepByIdx] = useState<Record<number, number>>({});
  const [ansBoxByStep, setAnsBoxByStep] = useState<Record<number, string>>({});
  const [pumpDoneMap, setPumpDoneMap] = useState<Record<string, boolean>>({});
  const [pumpWrong, setPumpWrong] = useState<string>('');

  // Stage 2: Compare < = > 1-by-1
  const [cmpIdx, setCmpIdx] = useState<number>(0);
  const [pendingSignByIdx, setPendingSignByIdx] = useState<
    Record<number, '<' | '=' | '>' | null>
  >({});
  const [cmpDone, setCmpDone] = useState<Record<number, boolean>>({});
  const [cmpWrong, setCmpWrong] = useState<string>('');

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

  const currentPump = PUMP_STEPS[pStep];
  const currentCmp = CAP_COMPARE[cmpIdx];
  const ansBox = ansBoxByStep[pStep] ?? '';
  const pumpVerified = Boolean(pumpDoneMap[currentPump.id]);
  const totalSubSteps = getTotalPumpSubSteps(currentPump.id);
  const pumpSubStep = pumpVerified
    ? totalSubSteps - 1
    : (pumpSubStepByIdx[pStep] ?? 0);
  const isPumpAnswerStep = pumpSubStep === totalSubSteps - 1;
  const pendingSign = pendingSignByIdx[cmpIdx] ?? null;
  const cmpVerified = Boolean(cmpDone[cmpIdx]);

  const setCurrentPumpSubStep = useCallback(
    (nextSub: number) => {
      const clamped = Math.max(0, Math.min(totalSubSteps - 1, nextSub));
      setPumpSubStepByIdx((p) => ({ ...p, [pStep]: clamped }));
      if (clamped < totalSubSteps - 1) setPumpWrong('');
    },
    [pStep, totalSubSteps]
  );

  const openPumpStep = useCallback(
    (idx: number) => {
      setPStep(idx);
      setPumpWrong('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentPumpStep = useCallback(() => {
    const stepId = PUMP_STEPS[pStep].id;
    setPumpDoneMap((p) => {
      const next = { ...p };
      delete next[stepId];
      return next;
    });
    setPumpSubStepByIdx((p) => ({ ...p, [pStep]: 0 }));
    setAnsBoxByStep((p) => ({ ...p, [pStep]: '' }));
    setPumpWrong('');
    setShowClue(false);
    setShowAnswer(false);
  }, [pStep]);

  const openCmpStep = useCallback(
    (idx: number) => {
      setCmpIdx(idx);
      setCmpWrong('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentCmpStep = useCallback(() => {
    setCmpDone((p) => {
      const next = { ...p };
      delete next[cmpIdx];
      return next;
    });
    setPendingSignByIdx((p) => ({ ...p, [cmpIdx]: null }));
    setCmpWrong('');
    setShowClue(false);
    setShowAnswer(false);
  }, [cmpIdx]);

  const resetAllPage19 = useCallback(() => {
    setPStep(0);
    setPumpSubStepByIdx({});
    setAnsBoxByStep({});
    setPumpDoneMap({});
    setPumpWrong('');
    setCmpIdx(0);
    setPendingSignByIdx({});
    setCmpDone({});
    setCmpWrong('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...PUMP_STEPS.map((s, i) => ({
      key: s.id,
      label: 2 + i,
      title: s.tag,
      isDone: Boolean(pumpDoneMap[s.id]),
    })),
    ...CAP_COMPARE.map((c, i) => ({
      key: `cmp-${c.id}`,
      label: 2 + PUMP_STEPS.length + i,
      title: c.isBonus
        ? `Bonus 1 · ${c.leftText} vs ${c.rightText}`
        : `Q3 (${c.label}) · ${c.leftText} vs ${c.rightText}`,
      isBonus: c.isBonus,
      isDone: Boolean(cmpDone[i]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    if (slideIdx <= PUMP_STEPS.length) {
      openPumpStep(slideIdx - 1);
      setStage('pump');
      return;
    }
    openCmpStep(slideIdx - 1 - PUMP_STEPS.length);
    setStage('compare');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'pump') {
      setPumpSubStepByIdx((p) => ({ ...p, [pStep]: totalSubSteps - 1 }));
      setAnsBoxByStep((p) => ({ ...p, [pStep]: String(currentPump.expected) }));
      setPumpDoneMap((p) => ({ ...p, [currentPump.id]: true }));
      setPumpWrong('');
    } else if (stage === 'compare') {
      setPendingSignByIdx((p) => ({ ...p, [cmpIdx]: currentCmp.answer }));
      setCmpDone((p) => ({ ...p, [cmpIdx]: true }));
      setCmpWrong('');
    }
  }, [revealAnswers, stage, pStep, totalSubSteps, currentPump, currentCmp, cmpIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-19');
  }, [stage, markCompleted]);

  const handleDigit = useCallback(
    (d: string) => {
      if (pumpVerified || !isPumpAnswerStep) return;
      setPumpWrong('');
      setAnsBoxByStep((p) => {
        const cur = p[pStep] ?? '';
        return cur.length < 5 ? { ...p, [pStep]: cur + d } : p;
      });
    },
    [pumpVerified, isPumpAnswerStep, pStep]
  );

  const handleBackspace = useCallback(() => {
    if (pumpVerified || !isPumpAnswerStep) return;
    setPumpWrong('');
    setAnsBoxByStep((p) => ({ ...p, [pStep]: (p[pStep] ?? '').slice(0, -1) }));
  }, [pumpVerified, isPumpAnswerStep, pStep]);

  const handlePumpAction = useCallback(() => {
    if (pumpVerified) {
      if (pStep < PUMP_STEPS.length - 1) openPumpStep(pStep + 1);
      else {
        openCmpStep(0);
        setStage('compare');
      }
      return;
    }
    if (!isPumpAnswerStep) {
      setCurrentPumpSubStep(pumpSubStep + 1);
      return;
    }
    if (!ansBox) return;
    const val = parseInt(ansBox, 10);
    if (val === currentPump.expected) {
      setPumpWrong('');
      setPumpDoneMap((p) => ({ ...p, [currentPump.id]: true }));
      wonAtRef.current = Date.now();
    } else {
      setPumpWrong(`You entered ${val.toLocaleString()} L. ${currentPump.clue}`);
    }
  }, [
    pumpVerified,
    pStep,
    isPumpAnswerStep,
    pumpSubStep,
    setCurrentPumpSubStep,
    ansBox,
    currentPump,
    openPumpStep,
    openCmpStep,
  ]);

  useEffect(() => {
    if (stage !== 'pump') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isPumpAnswerStep && e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (isPumpAnswerStep && e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handlePumpAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, isPumpAnswerStep, handleDigit, handleBackspace, handlePumpAction]);

  const handleCompareAction = () => {
    if (cmpVerified) {
      if (cmpIdx < CAP_COMPARE.length - 1) openCmpStep(cmpIdx + 1);
      else setStage('complete');
      return;
    }
    if (!pendingSign) return;
    if (pendingSign === currentCmp.answer) {
      setCmpWrong('');
      setCmpDone((p) => ({ ...p, [cmpIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setCmpWrong(
        `Not "${pendingSign}". Convert both sides to ml (1 L = 1,000 ml) and compare again.`
      );
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'pump') {
        if (!isPumpAnswerStep) {
          setCurrentPumpSubStep(pumpSubStep + 1);
        } else if (pumpVerified) {
          if (Date.now() - wonAtRef.current < 800) return;
          handlePumpAction();
        }
      } else if (stage === 'compare' && cmpVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleCompareAction();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('compare');
      else if (stage === 'compare') {
        if (cmpIdx > 0) openCmpStep(cmpIdx - 1);
        else {
          openPumpStep(PUMP_STEPS.length - 1);
          setStage('pump');
        }
      } else if (stage === 'pump') {
        if (pumpSubStep > 0 && !pumpVerified) setCurrentPumpSubStep(pumpSubStep - 1);
        else if (pStep > 0) openPumpStep(pStep - 1);
        else setStage('intro');
      } else if (stage === 'intro') prevTopic();
    }
  );

  const solvedRows = PETROL_ROWS.filter((r) => Boolean(pumpDoneMap[r.id]));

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
                    section="Let Us Compare"
                    point="Intro"
                    detail="Kiran's Petrol Pump & Compare"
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
                      resetAllPage19();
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
                  Kiran&apos;s Petrol Pump &amp;{' '}
                  <span className="text-blue-600">Capacity Compare</span>
                </>
              }
              description="Work through each multiplication, subtraction, and 5-tank addition one place-value micro-step at a time, then compare capacities using <, =, and >."
              ctaLabel="Open Petrol Pump Log"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'pump' && (
          <motion.div
            key={`p19-pump-${pStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="shrink-0 flex flex-col gap-2">
              <LessonTopBar
                left={
                  <div className="flex items-center gap-2 min-w-0">
                    <Fuel size={18} className="text-blue-600 shrink-0 -mt-0.5" />
                    <PdfStageLabel
                      section="Let Us Compare"
                      point={pStep < 5 ? 'Q1 · Petrol Pump' : `Q2 (${currentPump.id === 'qa' ? 'a' : 'b'})`}
                      detail={pStep < 5 ? currentPump.tag : undefined}
                    />
                  </div>
                }
                slides={allSlides}
                activeIndex={1 + pStep}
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
                      onClick={resetCurrentPumpStep}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[2rem] font-bold text-slate-900 tracking-tight leading-snug">
                {currentPump.prompt}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-base" data-no-tap="true">
                {showClue && (
                  <div className="px-4 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {currentPump.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-4 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentPump.expected.toLocaleString()} L</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center Stage — Pure Micro-Step Column Math + Final Step Keypad */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-2 py-2 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center justify-center gap-6">
                {/* Left / Center: Page 9 & 10 Style Micro-Step Column Animation */}
                <div className="flex-1 w-full flex flex-col items-center justify-center gap-2">
                  {pStep < 5 && (
                    <AnimatedPetrolMultiply
                      id={currentPump.id}
                      count={currentPump.count ?? 0}
                      litresEach={currentPump.litresEach ?? 0}
                      subStep={pumpSubStep}
                      verified={pumpVerified}
                    />
                  )}
                  {pStep === 5 && (
                    <AnimatedPetrolSubtract subStep={pumpSubStep} verified={pumpVerified} />
                  )}
                  {pStep === 6 && (
                    <AnimatedPetrolTotalAdd subStep={pumpSubStep} verified={pumpVerified} />
                  )}

                  {pStep < 5 && solvedRows.length > 0 && (
                    <div className="flex items-center justify-center flex-wrap gap-2 pt-1">
                      <span className="text-xs sm:text-sm font-semibold text-slate-500 mr-1">
                        Solved:
                      </span>
                      {solvedRows.map((r) => (
                        <div
                          key={r.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-800 tabular-nums"
                        >
                          <VehicleIcon id={r.id} size={14} />
                          <span>{r.totalLitres.toLocaleString()} L</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Dispenser Display + Keypad (Only Revealed on Final Step) */}
                {isPumpAnswerStep && (
                  <motion.div
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22 }}
                    className="w-full lg:w-[290px] shrink-0 flex flex-col gap-3 lg:border-l lg:border-slate-200 lg:pl-7"
                  >
                    <div
                      className={`py-3 px-4 rounded-2xl border-2 text-center tabular-nums transition-colors ${
                        pumpVerified
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : 'bg-blue-50/40 border-blue-600 text-slate-900'
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-600">{currentPump.tag}</div>
                      <div className="text-4xl sm:text-5xl font-bold mt-0.5">
                        {pumpVerified ? currentPump.expected.toLocaleString() : ansBox || '?'}{' '}
                        <span className="text-xl font-semibold text-slate-500">L</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                        <button
                          key={d}
                          type="button"
                          disabled={pumpVerified}
                          onClick={() => handleDigit(d)}
                          className={`${
                            d === '0' ? 'col-span-2' : ''
                          } h-12 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold text-2xl cursor-pointer transition-colors tabular-nums disabled:opacity-40`}
                        >
                          {d}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={pumpVerified}
                        onClick={handleBackspace}
                        aria-label="Backspace"
                        className="h-12 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40"
                      >
                        <Delete size={22} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              <PumpStepDots
                totalSteps={totalSubSteps}
                subStep={pumpSubStep}
                onChange={setCurrentPumpSubStep}
              />
            </div>

            <div
              className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4"
              data-no-tap="true"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {!isPumpAnswerStep ? (
                  <span className="text-base sm:text-lg font-medium text-slate-600">
                    {currentPump.stepCaptions[pumpSubStep]}
                  </span>
                ) : pumpWrong && !pumpVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-base sm:text-lg font-medium">
                    <XCircle size={22} className="shrink-0 text-rose-600" />
                    <span>{pumpWrong}</span>
                  </div>
                ) : pumpVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-base sm:text-lg font-semibold">
                    <CheckCircle2 size={22} className="shrink-0" />
                    <span>Verified! {currentPump.explanation}</span>
                  </div>
                ) : (
                  <span className="text-base sm:text-lg font-medium text-slate-600">
                    {currentPump.stepCaptions[totalSubSteps - 1]}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {pumpSubStep > 0 && !pumpVerified && (
                  <button
                    type="button"
                    onClick={() => setCurrentPumpSubStep(pumpSubStep - 1)}
                    className="px-4 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm sm:text-base cursor-pointer transition-colors"
                  >
                    Previous
                  </button>
                )}

                {!isPumpAnswerStep ? (
                  <ActionButton size="md" onClick={() => setCurrentPumpSubStep(pumpSubStep + 1)}>
                    Next Step
                  </ActionButton>
                ) : (
                  <ActionButton
                    size="md"
                    disabled={!pumpVerified && !ansBox}
                    onClick={handlePumpAction}
                  >
                    {pumpVerified
                      ? pStep < PUMP_STEPS.length - 1
                        ? 'Next Question'
                        : 'Next: Q3 Capacity Compare'
                      : 'Check'}
                  </ActionButton>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'compare' && (
          <motion.div
            key={`p19-cmp-${cmpIdx}`}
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
                    section="Let Us Compare"
                    point={currentCmp.isBonus ? undefined : `Q3 (${currentCmp.label})`}
                    isBonus={currentCmp.isBonus}
                    bonusNumber={currentCmp.isBonus ? 1 : undefined}
                    detail={`${currentCmp.leftText} vs ${currentCmp.rightText}`}
                  />
                }
                slides={allSlides}
                activeIndex={1 + PUMP_STEPS.length + cmpIdx}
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
                      onClick={resetCurrentCmpStep}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Compare both capacities using &lt;, =, or &gt;
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-base" data-no-tap="true">
                {showClue && (
                  <div className="px-4 py-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: Convert both sides to ml first (1 L = 1,000 ml).
                  </div>
                )}
                {showAnswer && (
                  <div className="px-4 py-2 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentCmp.answer}</strong> ({currentCmp.explain})
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col justify-center gap-8 py-4 max-w-4xl mx-auto w-full" data-no-tap="true">
              <div className="flex items-center justify-center gap-6 flex-wrap">
                <div className="px-7 py-5 rounded-2xl bg-white border border-slate-200 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                  {currentCmp.leftText}
                </div>
                <div
                  className={`w-24 h-20 rounded-2xl border-2 flex items-center justify-center text-4xl font-bold transition-colors ${
                    cmpVerified
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                      : pendingSign
                      ? 'bg-blue-50 border-blue-600 text-blue-700'
                      : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                  }`}
                >
                  {pendingSign || '?'}
                </div>
                <div className="px-7 py-5 rounded-2xl bg-white border border-slate-200 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                  {currentCmp.rightText}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-10 w-full max-w-2xl mx-auto items-end">
                {[
                  { label: 'Left Tank', ml: currentCmp.leftMl, color: 'bg-sky-500/85' },
                  { label: 'Right Tank', ml: currentCmp.rightMl, color: 'bg-indigo-500/85' },
                ].map((tank) => {
                  const maxMl = Math.max(currentCmp.leftMl, currentCmp.rightMl);
                  const ratio = Math.max(0.16, tank.ml / maxMl);
                  return (
                    <div key={tank.label} className="flex flex-col items-center">
                      <div className="w-full h-28 rounded-2xl border-2 border-slate-300 bg-white overflow-hidden flex items-end p-1.5">
                        <motion.div
                          animate={{ scaleY: cmpVerified ? ratio : 0.45 }}
                          transition={{ duration: 0.4 }}
                          style={{ transformOrigin: 'bottom' }}
                          className={`w-full h-full rounded-xl ${tank.color}`}
                        />
                      </div>
                      <span className="text-base font-bold text-slate-700 mt-2 tabular-nums">
                        {cmpVerified ? `${tank.ml.toLocaleString()} ml` : tank.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-5">
                {(['<', '=', '>'] as const).map((sign) => {
                  const selected = pendingSign === sign;
                  const isRight = cmpVerified && sign === currentCmp.answer;
                  const wrongPick = !cmpVerified && !!cmpWrong && selected;
                  return (
                    <button
                      key={sign}
                      type="button"
                      disabled={cmpVerified}
                      onClick={() => {
                        setPendingSignByIdx((p) => ({ ...p, [cmpIdx]: sign }));
                        setCmpWrong('');
                      }}
                      className={`w-32 h-16 rounded-2xl border-2 text-4xl font-bold cursor-pointer transition-colors ${
                        isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : wrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-800'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      {sign}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {cmpWrong && !cmpVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{cmpWrong}</span>
                  </div>
                ) : cmpVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {currentCmp.explain}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Pick &lt;, =, or &gt;, then click Check.
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!cmpVerified && !pendingSign}
                onClick={handleCompareAction}
              >
                {cmpVerified
                  ? cmpIdx < CAP_COMPARE.length - 1
                    ? 'Next Pair'
                    : 'Finish'
                  : 'Check'}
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
              Petrol Pump &amp; Compare <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              You tallied Kiran&apos;s daily pump log and compared every litre/ml pair accurately.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 mb-7 overflow-hidden">
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Total Fuel Pumped</span>
                <span className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">4,021 L</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Bus − Truck Difference</span>
                <span className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">300 L</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Capacity Compare</span>
                <span className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">6/6 solved</span>
              </div>
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage19();
                  setIntroVisited(true);
                  setStage('pump');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Sam &amp; Tina&apos;s Petrol (Add &amp; Subtract)
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
