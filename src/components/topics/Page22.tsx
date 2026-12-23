import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Delete,
  Eye,
  Lightbulb,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { Mascot3D } from '../mascot/Mascot3D';
import { Capacity3D } from '../3d/Capacity3D';
import { ActionButton } from '../ui/ActionButton';
import { IntroHero } from '../ui/IntroHero';
import { LessonTopBar, PdfStageLabel } from '../ui/SlideNav';
import {
  getTotalPage22Steps,
  PAGE22_STEP_DESCRIPTIONS,
  Page22AnimatedSteps,
  Page22StepDots,
} from '../ui/Page22Visuals';

type Page22Stage = 'intro' | 'play' | 'complete';

interface FinalChallenge {
  id: string;
  label: string;
  title: string;
  variant: 'oil' | 'milk' | 'juice' | 'bucket';
  containerCount: number;
  pendingBadge: string;
  prompt: string;
  doubleLine: string;
  targetL: number;
  targetMl: number;
  clue: string;
  explanation: string;
  isBonus?: boolean;
}

const FINAL_CHALLENGES: FinalChallenge[] = [
  {
    id: 'q4',
    label: 'Q4',
    title: 'Factory Oil Containers',
    variant: 'oil',
    containerCount: 7,
    pendingBadge: '8 L 400 ml ÷ 7',
    prompt: 'In a factory, 8 L 400 ml of oil is equally poured into 7 containers. How much oil does each container hold?',
    doubleLine: '7 containers ↔ 8,400 ml → 1 container ↔ ?',
    targetL: 1,
    targetMl: 200,
    clue: 'Convert 8 L 400 ml into ml (8,400 ml), divide by 7, then convert back to L and ml.',
    explanation: '8 L 400 ml = 8,400 ml. Divide by 7: 8,400 ÷ 7 = 1,200 ml = 1 L 200 ml.',
  },
  {
    id: 'q5',
    label: 'Q5',
    title: 'Buttermilk Containers',
    variant: 'milk',
    containerCount: 8,
    pendingBadge: '1 L 75 ml',
    prompt: 'One container holds 1 L 75 ml of buttermilk. How much buttermilk is there in 8 such containers?',
    doubleLine: '1 container ↔ 1,075 ml → 8 containers ↔ ?',
    targetL: 8,
    targetMl: 600,
    clue: 'Multiply 8 × 1 L and 8 × 75 ml separately (or multiply 1,075 ml × 8).',
    explanation: '8 × 1 L = 8 L. And 8 × 75 ml = 600 ml → 8 L 600 ml (8,600 ml).',
  },
  {
    id: 'b1',
    label: 'Challenge 3',
    title: 'Equal Juice Bottles',
    variant: 'juice',
    containerCount: 9,
    pendingBadge: '6 L 300 ml ÷ 9',
    prompt: '6 L 300 ml of mango juice is poured equally into 9 bottles. How much juice is in each bottle?',
    doubleLine: '9 bottles ↔ 6,300 ml → 1 bottle ↔ ?',
    targetL: 0,
    targetMl: 700,
    clue: 'Convert 6 L 300 ml into ml (6,300 ml), then divide by 9 (enter 0 for L).',
    explanation: '6 L 300 ml = 6,300 ml. Divide by 9 → 700 ml (0 L 700 ml).',
    isBonus: true,
  },
  {
    id: 'b2',
    label: 'Challenge 4',
    title: 'Water Tank Buckets',
    variant: 'bucket',
    containerCount: 5,
    pendingBadge: '2 L 250 ml',
    prompt: 'One bucket holds 2 L 250 ml of water. How much water will 5 full buckets hold?',
    doubleLine: '1 bucket ↔ 2,250 ml → 5 buckets ↔ ?',
    targetL: 11,
    targetMl: 250,
    clue: 'Multiply 5 × 2 L and 5 × 250 ml, then carry 1,000 ml into +1 L.',
    explanation: '5 × 2 L = 10 L, and 5 × 250 ml = 1,250 ml = 1 L 250 ml → 11 L 250 ml.',
    isBonus: true,
  },
];

export const Page22: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, setCurrentTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page22Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [cIdx, setCIdx] = useState<number>(0);
  const [subStepByIdx, setSubStepByIdx] = useState<Record<number, number>>({});
  const [lBoxByIdx, setLBoxByIdx] = useState<Record<number, string>>({});
  const [mlBoxByIdx, setMlBoxByIdx] = useState<Record<number, string>>({});
  const [activeField, setActiveField] = useState<'l' | 'ml'>('l');
  const [cDone, setCDone] = useState<Record<number, boolean>>({});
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

  const current = FINAL_CHALLENGES[cIdx];
  const totalSteps = getTotalPage22Steps(current.id);
  const subStep = subStepByIdx[cIdx] ?? 0;
  const maxStep = totalSteps - 1;
  const onFinalStep = subStep >= maxStep;
  const lBox = lBoxByIdx[cIdx] ?? '';
  const mlBox = mlBoxByIdx[cIdx] ?? '';
  const verified = Boolean(cDone[cIdx]);

  const setSubStep = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(maxStep, next));
      setSubStepByIdx((p) => ({ ...p, [cIdx]: clamped }));
      setWrongMsg('');
    },
    [cIdx, maxStep]
  );

  const openChallenge = useCallback(
    (idx: number) => {
      setCIdx(idx);
      setActiveField('l');
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentChallenge = useCallback(() => {
    setCDone((p) => {
      const next = { ...p };
      delete next[cIdx];
      return next;
    });
    setSubStepByIdx((p) => ({ ...p, [cIdx]: 0 }));
    setLBoxByIdx((p) => ({ ...p, [cIdx]: '' }));
    setMlBoxByIdx((p) => ({ ...p, [cIdx]: '' }));
    setActiveField('l');
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, [cIdx]);

  const resetAllPage22 = useCallback(() => {
    setCIdx(0);
    setSubStepByIdx({});
    setLBoxByIdx({});
    setMlBoxByIdx({});
    setActiveField('l');
    setCDone({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...FINAL_CHALLENGES.map((c, i) => ({
      key: c.id,
      label: 2 + i,
      title: c.isBonus ? `Bonus ${i - 1} · ${c.title}` : `${c.label} · ${c.title}`,
      isBonus: c.isBonus,
      isDone: Boolean(cDone[i]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    openChallenge(slideIdx - 1);
    setStage('play');
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setShowAnswer(true);
      setSubStepByIdx((p) => ({ ...p, [cIdx]: maxStep }));
      setLBoxByIdx((p) => ({ ...p, [cIdx]: String(current.targetL) }));
      setMlBoxByIdx((p) => ({ ...p, [cIdx]: String(current.targetMl) }));
      setCDone((p) => ({ ...p, [cIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, cIdx, maxStep]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-22');
  }, [stage, markCompleted]);

  const handleDigit = useCallback(
    (d: string) => {
      if (verified || !onFinalStep) return;
      setWrongMsg('');
      if (activeField === 'l' && lBox.length < 2) {
        setLBoxByIdx((p) => ({ ...p, [cIdx]: (p[cIdx] ?? '') + d }));
      } else if (activeField === 'ml' && mlBox.length < 3) {
        setMlBoxByIdx((p) => ({ ...p, [cIdx]: (p[cIdx] ?? '') + d }));
      }
    },
    [verified, onFinalStep, activeField, lBox.length, mlBox.length, cIdx]
  );

  const handleBackspace = useCallback(() => {
    if (verified || !onFinalStep) return;
    setWrongMsg('');
    if (activeField === 'ml') {
      if (mlBox.length > 0) {
        setMlBoxByIdx((p) => ({ ...p, [cIdx]: (p[cIdx] ?? '').slice(0, -1) }));
      } else {
        setActiveField('l');
      }
    } else {
      setLBoxByIdx((p) => ({ ...p, [cIdx]: (p[cIdx] ?? '').slice(0, -1) }));
    }
  }, [verified, onFinalStep, activeField, mlBox.length, cIdx]);

  const handleAction = useCallback(() => {
    if (verified) {
      if (cIdx < FINAL_CHALLENGES.length - 1) openChallenge(cIdx + 1);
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
      setCDone((p) => ({ ...p, [cIdx]: true }));
      wonAtRef.current = Date.now();
    } else if (lv * 1000 + mv === current.targetL * 1000 + current.targetMl) {
      setWrongMsg('Total ml matches — bundle every 1,000 ml into 1 L.');
    } else {
      setWrongMsg(`You entered ${lv} L ${mv} ml. ${current.clue}`);
    }
  }, [verified, cIdx, onFinalStep, subStep, setSubStep, lBox, mlBox, current, openChallenge]);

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
      } else if (stage === 'complete') setCurrentTopic('page-1');
    },
    () => {
      if (stage === 'complete') setStage('play');
      else if (stage === 'play') {
        if (subStep > 0) setSubStep(subStep - 1);
        else if (cIdx > 0) openChallenge(cIdx - 1);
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
                    detail="Chapter 8 Finale"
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
                      resetAllPage22();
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
                  Oil Drums, Buttermilk &amp;{' '}
                  <span className="text-blue-600">Chapter Finale</span>
                </>
              }
              description="Inspect 3D containers to split 8 L 400 ml of oil into 7 factory drums and scale 8 vessels of buttermilk."
              ctaLabel="Start Final Challenges"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p22-${cIdx}`}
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
                    section="Let Us Solve"
                    point={current.isBonus ? undefined : current.label}
                    isBonus={current.isBonus}
                    bonusNumber={current.isBonus ? cIdx - 1 : undefined}
                    detail={current.title}
                  />
                }
                slides={allSlides}
                activeIndex={1 + cIdx}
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

              <h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-slate-900 tracking-tight leading-snug">
                {current.prompt}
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
                    Answer: <strong>{current.targetL} L {current.targetMl} ml</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center Stage */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-6 py-2" data-no-tap="true">
              {/* Left: Floating 3D Drums / Vessels / Jugs / Buckets */}
              <div className="flex-1 w-full h-[200px] sm:h-[270px] lg:h-full">
                <Capacity3D
                  mode="drums"
                  containerCount={current.containerCount}
                  containerVariant={current.variant}
                  fillRatio={verified ? 0.85 : 0.62}
                  perContainerLabel={
                    verified ? `${current.targetL} L ${current.targetMl} ml` : current.pendingBadge
                  }
                />
              </div>

              {/* Right: Micro-Step Animated Math + Step Dots + Final-Step L/ml Keypad */}
              <div className="w-full lg:w-[390px] shrink-0 flex flex-col items-center justify-center gap-2.5">
                <Page22AnimatedSteps id={current.id} subStep={subStep} verified={verified} />
                <Page22StepDots total={totalSteps} step={subStep} onChange={setSubStep} />

                {onFinalStep && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className="w-full flex flex-col gap-2.5 pt-1"
                  >
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        disabled={verified}
                        onClick={() => setActiveField('l')}
                        className={`flex-1 flex items-baseline justify-center gap-1.5 py-2.5 px-4 rounded-xl border-2 text-2xl sm:text-3xl font-bold tabular-nums cursor-pointer transition-colors ${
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
                        className={`flex-1 flex items-baseline justify-center gap-1.5 py-2.5 px-4 rounded-xl border-2 text-2xl sm:text-3xl font-bold tabular-nums cursor-pointer transition-colors ${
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

                    <div className="grid grid-cols-3 gap-1.5">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
                        <button
                          key={d}
                          type="button"
                          disabled={verified}
                          onClick={() => handleDigit(d)}
                          className={`${
                            d === '0' ? 'col-span-2' : ''
                          } h-10 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold text-lg cursor-pointer transition-colors tabular-nums disabled:opacity-40`}
                        >
                          {d}
                        </button>
                      ))}
                      <button
                        type="button"
                        disabled={verified}
                        onClick={handleBackspace}
                        aria-label="Backspace"
                        className="h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40"
                      >
                        <Delete size={17} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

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
                    {PAGE22_STEP_DESCRIPTIONS[current.id]?.[subStep]}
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
                    ? cIdx < FINAL_CHALLENGES.length - 1
                      ? 'Next Challenge'
                      : 'Claim Chapter 8 Trophy'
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
            className="flex-1 min-h-0 flex flex-col items-center justify-center text-center max-w-4xl w-full mx-auto py-2"
          >
            <h1 className="text-5xl sm:text-6xl lg:text-[4.25rem] font-bold text-slate-900 tracking-tight leading-[1.08] mb-2">
              Chapter Completed
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 font-medium mb-2">
              Weight &amp; Capacity · All 22 Lessons Finished
            </p>

            <div className="mt-2 flex items-center justify-center">
              <Mascot3D mood="dance" width={380} height={380} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
