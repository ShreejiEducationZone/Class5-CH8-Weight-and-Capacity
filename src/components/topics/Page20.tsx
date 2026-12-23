import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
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
  AnimatedQ4Addition,
  AnimatedQ4Subtraction,
  Page20StepDots,
  TOTAL_Q4A_STEPS,
  TOTAL_Q4B_STEPS,
} from '../ui/Page20Visuals';

type Page20Stage = 'intro' | 'play' | 'complete';

interface Q4PartConfig {
  id: 'q4a' | 'q4b';
  pointLabel: string;
  detailLabel: string;
  partQuestion: string;
  targetL: number;
  targetMl: number;
  totalSteps: number;
  stepLabels: string[];
  clue: string;
  explanation: string;
}

const FULL_PDF_STORY =
  "Tina bought 2 L 500 ml of petrol. Sam bought 2 L 800 ml more petrol than Tina. After filling petrol, Sam's vehicle has 9 L of petrol.";

const Q4_PARTS: Q4PartConfig[] = [
  {
    id: 'q4a',
    pointLabel: 'Q4 (a)',
    detailLabel: "Sam's Petrol Bought",
    partQuestion: 'How much petrol did Sam buy?',
    targetL: 5,
    targetMl: 300,
    totalSteps: TOTAL_Q4A_STEPS,
    stepLabels: [
      'Compare Tina’s 2 L 500 ml and Sam’s extra 2 L 800 ml.',
      'Step 1: Separate Litres (L) and Millilitres (ml) into two columns.',
      'Step 2: Add the Litres column: 2 L + 2 L = 4 L.',
      'Step 3: Add the Millilitres column: 500 ml + 800 ml = 1,300 ml.',
      'Step 4: Regroup 1,300 ml into 1 L + 300 ml.',
      'Step 5: Carry +1 L over into the Litres column.',
      'Step 6: Enter total Litres (4 + 1) and remaining ml on the keypad.',
    ],
    clue: '4 L + 1 carried L = 5 L, and 1,300 ml − 1,000 ml leaves 300 ml.',
    explanation: '2 L 500 ml + 2 L 800 ml = 4 L + 1,300 ml = 5 L 300 ml.',
  },
  {
    id: 'q4b',
    pointLabel: 'Q4 (b)',
    detailLabel: 'Petrol in Tank Earlier',
    partQuestion: "How much petrol was in Sam's vehicle earlier?",
    targetL: 3,
    targetMl: 700,
    totalSteps: TOTAL_Q4B_STEPS,
    stepLabels: [
      'Earlier petrol + 5 L 300 ml filled = 9 L now, so subtract 9 L − 5 L 300 ml.',
      'Step 1: Compare ml — 000 ml is smaller than 300 ml, so borrow 1 L.',
      'Step 2: Borrow 1 L from 9 L (becomes 8 L) to add 1,000 ml.',
      'Step 3: Subtract Ones & Tens in ml: 0 − 0 = 0 and 0 − 0 = 0.',
      'Step 4: Subtract Hundreds in ml: 10 − 3 = 7 → 700 ml.',
      'Step 5: Subtract Litres (8 − 5 = ?) and enter L & ml on the keypad.',
    ],
    clue: 'Borrow 1 L from 9 L → 8 L 1,000 ml. Then 8 − 5 = 3 L and 1,000 − 300 = 700 ml.',
    explanation: '9 L − 5 L 300 ml = 8 L 1,000 ml − 5 L 300 ml = 3 L 700 ml.',
  },
];

export const Page20: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page20Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [pIdx, setPIdx] = useState<number>(0);
  const [subStepByIdx, setSubStepByIdx] = useState<Record<number, number>>({});
  const [lBoxByIdx, setLBoxByIdx] = useState<Record<number, string>>({});
  const [mlBoxByIdx, setMlBoxByIdx] = useState<Record<number, string>>({});
  const [activeField, setActiveField] = useState<'l' | 'ml'>('l');
  const [partDone, setPartDone] = useState<Record<number, boolean>>({});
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

  const current = Q4_PARTS[pIdx];
  const subStep = subStepByIdx[pIdx] ?? 0;
  const maxStep = current.totalSteps - 1;
  const onFinalStep = subStep >= maxStep;
  const lBox = lBoxByIdx[pIdx] ?? '';
  const mlBox = mlBoxByIdx[pIdx] ?? '';
  const verified = Boolean(partDone[pIdx]);

  const openPart = useCallback(
    (idx: number) => {
      setPIdx(idx);
      setActiveField('l');
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const setSubStep = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(maxStep, next));
      setSubStepByIdx((p) => ({ ...p, [pIdx]: clamped }));
      setWrongMsg('');
    },
    [pIdx, maxStep]
  );

  const resetCurrentPart = useCallback(() => {
    setPartDone((p) => {
      const next = { ...p };
      delete next[pIdx];
      return next;
    });
    setSubStepByIdx((p) => ({ ...p, [pIdx]: 0 }));
    setLBoxByIdx((p) => ({ ...p, [pIdx]: '' }));
    setMlBoxByIdx((p) => ({ ...p, [pIdx]: '' }));
    setActiveField('l');
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, [pIdx]);

  const resetAllPage20 = useCallback(() => {
    setPIdx(0);
    setSubStepByIdx({});
    setLBoxByIdx({});
    setMlBoxByIdx({});
    setActiveField('l');
    setPartDone({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro · Q4 Story', isDone: introVisited },
    ...Q4_PARTS.map((part, i) => ({
      key: part.id,
      label: 2 + i,
      title: `${part.pointLabel} · ${part.detailLabel}`,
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
      setLBoxByIdx((p) => ({ ...p, [pIdx]: String(current.targetL) }));
      setMlBoxByIdx((p) => ({ ...p, [pIdx]: String(current.targetMl) }));
      setPartDone((p) => ({ ...p, [pIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, pIdx, maxStep]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-20');
  }, [stage, markCompleted]);

  const handleDigit = useCallback(
    (d: string) => {
      if (verified || !onFinalStep) return;
      setWrongMsg('');
      if (activeField === 'l' && lBox.length < 2) {
        setLBoxByIdx((p) => ({ ...p, [pIdx]: (p[pIdx] ?? '') + d }));
      } else if (activeField === 'ml' && mlBox.length < 3) {
        setMlBoxByIdx((p) => ({ ...p, [pIdx]: (p[pIdx] ?? '') + d }));
      }
    },
    [verified, onFinalStep, activeField, lBox.length, mlBox.length, pIdx]
  );

  const handleBackspace = useCallback(() => {
    if (verified || !onFinalStep) return;
    setWrongMsg('');
    if (activeField === 'ml') {
      if (mlBox.length > 0) {
        setMlBoxByIdx((p) => ({ ...p, [pIdx]: (p[pIdx] ?? '').slice(0, -1) }));
      } else {
        setActiveField('l');
      }
    } else {
      setLBoxByIdx((p) => ({ ...p, [pIdx]: (p[pIdx] ?? '').slice(0, -1) }));
    }
  }, [verified, onFinalStep, activeField, mlBox.length, pIdx]);

  const handleAction = useCallback(() => {
    if (verified) {
      if (pIdx < Q4_PARTS.length - 1) openPart(pIdx + 1);
      else setStage('complete');
      return;
    }
    if (!onFinalStep) {
      setSubStep(subStep + 1);
      return;
    }
    if (!lBox && !mlBox) return;
    const lv = parseInt(lBox || '0', 10);
    const mv = parseInt(mlBox || '0', 10);
    if (lv === current.targetL && mv === current.targetMl) {
      setWrongMsg('');
      setPartDone((p) => ({ ...p, [pIdx]: true }));
      wonAtRef.current = Date.now();
    } else if (lv * 1000 + mv === current.targetL * 1000 + current.targetMl) {
      setWrongMsg('Total ml is right! Regroup every 1,000 ml into 1 L.');
    } else {
      setWrongMsg(`You entered ${lv} L ${mv} ml. ${current.clue}`);
    }
  }, [verified, pIdx, onFinalStep, subStep, lBox, mlBox, current, openPart, setSubStep]);

  useEffect(() => {
    if (stage !== 'play') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleAction();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, handleDigit, handleBackspace, handleAction]);

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'play') {
        if (!onFinalStep) setSubStep(subStep + 1);
        else if (verified) {
          if (Date.now() - wonAtRef.current < 800) return;
          handleAction();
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
                    section="Let Us Compare"
                    point="Question 4"
                    detail="Sam & Tina's Petrol"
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
                      resetAllPage20();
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
                  Question 4:{' '}
                  <span className="text-blue-600">Sam &amp; Tina&apos;s Petrol</span>
                </>
              }
              description={
                <>
                  {FULL_PDF_STORY} Solve both parts <strong className="text-slate-900">(a)</strong> and{' '}
                  <strong className="text-slate-900">(b)</strong> step-by-step.
                </>
              }
              ctaLabel="Start Question 4 (a)"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p20-${pIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header + Full PDF Question 4 */}
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={
                  <div className="flex items-center gap-2 min-w-0">
                    <Fuel size={18} className="text-blue-600 shrink-0 -mt-0.5" />
                    <PdfStageLabel
                      section="Let Us Compare"
                      point={current.pointLabel}
                      detail={current.detailLabel}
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

              {/* Full Textbook Question Story + Part Prompt */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2 text-sm sm:text-base font-medium text-slate-700 leading-snug">
                <span className="font-bold text-slate-900">Q4. </span>
                {FULL_PDF_STORY}
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-slate-900 tracking-tight leading-snug">
                <span className="text-blue-600">{current.pointLabel}:</span> {current.partQuestion}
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
                    Answer: <strong>{current.targetL} L {current.targetMl} ml</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center Stage: Full-width during micro-steps, split with Keypad on final step */}
            <div
              className="flex-1 min-h-0 flex flex-col lg:flex-row items-center justify-center gap-6 py-2 max-w-6xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-w-0 w-full flex flex-col items-center justify-center gap-2">
                {current.id === 'q4a' ? (
                  <AnimatedQ4Addition step={subStep} verified={verified} />
                ) : (
                  <AnimatedQ4Subtraction step={subStep} verified={verified} />
                )}

                <Page20StepDots total={current.totalSteps} step={subStep} onChange={setSubStep} />
              </div>

              {/* Right: L/ml Answer Slots + Keypad shown cleanly on the final step */}
              {onFinalStep && (
                <motion.div
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.24 }}
                  className="w-full lg:w-[320px] shrink-0 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={verified}
                      onClick={() => setActiveField('l')}
                      className={`flex-1 flex items-baseline justify-center gap-1.5 py-3 px-4 rounded-xl border-2 text-3xl font-bold tabular-nums cursor-pointer transition-colors ${
                        verified
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : activeField === 'l'
                          ? 'bg-blue-50/40 border-blue-600 text-slate-900'
                          : 'bg-white border-slate-300 text-slate-800'
                      }`}
                    >
                      <span>{verified ? current.targetL : lBox || '?'}</span>
                      <span className="text-base font-semibold text-slate-500">L</span>
                    </button>
                    <button
                      type="button"
                      disabled={verified}
                      onClick={() => setActiveField('ml')}
                      className={`flex-1 flex items-baseline justify-center gap-1.5 py-3 px-4 rounded-xl border-2 text-3xl font-bold tabular-nums cursor-pointer transition-colors ${
                        verified
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                          : activeField === 'ml'
                          ? 'bg-blue-50/40 border-blue-600 text-slate-900'
                          : 'bg-white border-slate-300 text-slate-800'
                      }`}
                    >
                      <span>{verified ? current.targetMl : mlBox || '?'}</span>
                      <span className="text-base font-semibold text-slate-500">ml</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        disabled={verified}
                        onClick={() => handleDigit(d)}
                        className={`${
                          d === '0' ? 'col-span-2' : ''
                        } h-12 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold text-xl cursor-pointer transition-colors tabular-nums disabled:opacity-40`}
                      >
                        {d}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={verified}
                      onClick={handleBackspace}
                      aria-label="Backspace"
                      className="h-12 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40"
                    >
                      <Delete size={20} />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Bottom Step & Action Bar */}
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
                    {current.stepLabels[subStep]}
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

                <ActionButton
                  size="md"
                  disabled={onFinalStep && !verified && !lBox && !mlBox}
                  onClick={handleAction}
                >
                  {verified
                    ? pIdx < Q4_PARTS.length - 1
                      ? 'Next Part'
                      : 'Finish'
                    : onFinalStep
                    ? 'Check'
                    : 'Next Step'}
                </ActionButton>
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
              Question 4 <span className="text-emerald-600">Mastered!</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mb-6">
              You solved both parts of Sam &amp; Tina&apos;s petrol story step by step.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 mb-7 overflow-hidden">
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Q4 (a) · Sam Bought</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">
                  5 L 300 ml
                </span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Q4 (b) · In Tank Earlier</span>
                <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">
                  3 L 700 ml
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage20();
                  setIntroVisited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Picnic, Milk &amp; Juice
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
