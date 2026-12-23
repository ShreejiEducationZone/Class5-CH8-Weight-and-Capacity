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
  ConversionPlaceValueVisual,
  DevMilkVisual,
  MaryVsDaisyVisual,
} from '../ui/Page18Visuals';

type Page18Stage = 'intro' | 'debate' | 'convert' | 'complete';

interface CapConvOption {
  label: string;
  valueMl: number;
}

interface CapConvItem {
  id: string;
  label: string;
  direction: 'to-ml' | 'to-lml';
  promptLeft: string;
  expectedMl: number;
  answer: string;
  options: CapConvOption[];
  clue: string;
  explanation: string;
  isBonus?: boolean;
}

const CAP_CONVERSIONS: CapConvItem[] = [
  {
    id: 'a',
    label: 'a',
    direction: 'to-ml',
    promptLeft: '3 L 8 ml',
    expectedMl: 3008,
    answer: '3,008 ml',
    options: [
      { label: '38 ml', valueMl: 38 },
      { label: '308 ml', valueMl: 308 },
      { label: '3,008 ml', valueMl: 3008 },
      { label: '3,080 ml', valueMl: 3080 },
    ],
    clue: 'Convert 3 L to thousands of ml, and make sure the ml part fills all 3 slots (Hundreds, Tens, Ones).',
    explanation: '3 L = 3,000 ml. Since 8 ml is single-digit, keep two zeros: 3,008 ml.',
  },
  {
    id: 'b',
    label: 'b',
    direction: 'to-ml',
    promptLeft: '9 L 90 ml',
    expectedMl: 9090,
    answer: '9,090 ml',
    options: [
      { label: '990 ml', valueMl: 990 },
      { label: '9,009 ml', valueMl: 9009 },
      { label: '9,090 ml', valueMl: 9090 },
      { label: '9,900 ml', valueMl: 9900 },
    ],
    clue: 'Convert 9 L to thousands of ml, then place 90 ml into the 3-digit H–T–O slots.',
    explanation: '9 L = 9,000 ml. Plus 90 ml (090) = 9,090 ml.',
  },
  {
    id: 'c',
    label: 'c',
    direction: 'to-lml',
    promptLeft: '14,075 ml',
    expectedMl: 14075,
    answer: '14 L 75 ml',
    options: [
      { label: '14 L 75 ml', valueMl: 14075 },
      { label: '1 L 475 ml', valueMl: 1475 },
      { label: '14 L 750 ml', valueMl: 14750 },
      { label: '140 L 75 ml', valueMl: 140075 },
    ],
    clue: 'Group every 1,000 ml as 1 L (everything from Thousands up is L, and the last 3 digits are ml).',
    explanation: '14,000 ml = 14 L, and 075 ml = 75 ml → 14 L 75 ml.',
  },
  {
    id: 'd',
    label: 'd',
    direction: 'to-ml',
    promptLeft: '8 L 86 ml',
    expectedMl: 8086,
    answer: '8,086 ml',
    options: [
      { label: '886 ml', valueMl: 886 },
      { label: '8,860 ml', valueMl: 8860 },
      { label: '8,086 ml', valueMl: 8086 },
      { label: '8,068 ml', valueMl: 8068 },
    ],
    clue: 'Convert 8 L to thousands of ml, then fit 86 ml into the 3-digit H–T–O slots.',
    explanation: '8 L = 8,000 ml. Plus 86 ml (086) = 8,086 ml.',
  },
  {
    id: 'e',
    label: 'e',
    direction: 'to-lml',
    promptLeft: '12,200 ml',
    expectedMl: 12200,
    answer: '12 L 200 ml',
    options: [
      { label: '1 L 220 ml', valueMl: 1220 },
      { label: '12 L 20 ml', valueMl: 12020 },
      { label: '12 L 200 ml', valueMl: 12200 },
      { label: '122 L', valueMl: 122000 },
    ],
    clue: 'Separate the thousands (L) from the last 3 digits (ml).',
    explanation: '12,000 ml = 12 L, and 200 ml = 200 ml → 12 L 200 ml.',
  },
  {
    id: 'f',
    label: 'f',
    direction: 'to-lml',
    promptLeft: '18,350 ml',
    expectedMl: 18350,
    answer: '18 L 350 ml',
    options: [
      { label: '18 L 35 ml', valueMl: 18035 },
      { label: '18 L 350 ml', valueMl: 18350 },
      { label: '1 L 835 ml', valueMl: 1835 },
      { label: '183 L 50 ml', valueMl: 183050 },
    ],
    clue: 'Separate the thousands (L) from the last 3 digits (ml).',
    explanation: '18,000 ml = 18 L, and 350 ml → 18 L 350 ml.',
  },
  {
    id: 'b1',
    label: '7',
    direction: 'to-ml',
    promptLeft: '6 L 4 ml',
    expectedMl: 6004,
    answer: '6,004 ml',
    options: [
      { label: '64 ml', valueMl: 64 },
      { label: '604 ml', valueMl: 604 },
      { label: '6,040 ml', valueMl: 6040 },
      { label: '6,004 ml', valueMl: 6004 },
    ],
    clue: 'Convert 6 L to thousands of ml, and use zeros in Hundreds and Tens before the 4 ml.',
    explanation: '6 L = 6,000 ml + 4 ml = 6,004 ml.',
    isBonus: true,
  },
  {
    id: 'b2',
    label: '8',
    direction: 'to-lml',
    promptLeft: '15,005 ml',
    expectedMl: 15005,
    answer: '15 L 5 ml',
    options: [
      { label: '15 L 50 ml', valueMl: 15050 },
      { label: '15 L 500 ml', valueMl: 15500 },
      { label: '15 L 5 ml', valueMl: 15005 },
      { label: '1 L 505 ml', valueMl: 1505 },
    ],
    clue: 'Split into thousands (L) and the last 3 digits (005 ml).',
    explanation: '15,000 ml = 15 L, and 005 ml = 5 ml → 15 L 5 ml.',
    isBonus: true,
  },
];

const DEBATE_STEPS = [
  {
    title: "Dev's family needs 1 L milk daily. On Sunday they need 500 ml more. Total Sunday milk?",
    section: 'Different Units but Same Measure',
    point: "Dev's Milk",
    clue: 'First change 1 L into millilitres (1 L = 1,000 ml), then add the extra 500 ml.',
    explanation: '1 L = 1,000 ml. Adding 500 ml gives 1,000 + 500 = 1,500 ml.',
    answer: '1,500 ml',
  },
  {
    title: 'Mary and Daisy filled a bottle with 1 L 400 ml of water. Who wrote it right?',
    section: 'Let Us Think',
    point: 'Q1 · Mary vs Daisy',
    clue: 'Convert 1 L to 1,000 ml and check which student actually added 400 ml (not 40 ml!).',
    explanation: '1 L = 1,000 ml + 400 ml = 1,400 ml. Daisy wrote 1,040 ml, which means 1 L 40 ml.',
    answer: 'Mary (1,400 ml)',
  },
  {
    title: 'Why is Mary’s 1,400 ml correct for 1 L 400 ml?',
    section: 'Let Us Think',
    point: 'Place-Value Check',
    clue: 'Look at the Hundreds column in both place-value strips above — where should 4 go for 400 ml?',
    explanation: '400 ml puts 4 in the Hundreds place → 1,000 + 400 = 1,400 ml.',
    answer: '1 L = 1,000 ml and 400 puts 4 in Hundreds',
  },
];

export const Page18: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page18Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: Debate in 3 visual steps
  const [dStep, setDStep] = useState<number>(0);
  const [devPick, setDevPick] = useState<string | null>(null);
  const [personPick, setPersonPick] = useState<'daisy' | 'mary' | null>(null);
  const [reasonPick, setReasonPick] = useState<string | null>(null);
  const [debateDone, setDebateDone] = useState<Record<number, boolean>>({});
  const [debateWrong, setDebateWrong] = useState<string>('');

  // Stage 2: Conversions (a)-(f) + bonus with 4 clickable options + live place-value preview
  const [cIdx, setCIdx] = useState<number>(0);
  const [convOptByIdx, setConvOptByIdx] = useState<Record<number, CapConvOption | null>>({});
  const [convDone, setConvDone] = useState<Record<number, boolean>>({});
  const [convWrong, setConvWrong] = useState<string>('');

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

  const current = CAP_CONVERSIONS[cIdx];
  const debateVerified = Boolean(debateDone[dStep]);
  const convVerified = Boolean(convDone[cIdx]);
  const selectedConvOpt = convOptByIdx[cIdx] ?? null;

  const openDebateStep = (idx: number) => {
    setDStep(idx);
    setDebateWrong('');
    setShowClue(false);
    setShowAnswer(revealAnswers);
  };

  const resetCurrentDebateStep = () => {
    setDebateDone((p) => {
      const next = { ...p };
      delete next[dStep];
      return next;
    });
    if (dStep === 0) setDevPick(null);
    else if (dStep === 1) setPersonPick(null);
    else setReasonPick(null);
    setDebateWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const openConvItem = useCallback(
    (idx: number) => {
      setCIdx(idx);
      setConvWrong('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentConvItem = useCallback(() => {
    setConvDone((p) => {
      const next = { ...p };
      delete next[cIdx];
      return next;
    });
    setConvOptByIdx((p) => ({ ...p, [cIdx]: null }));
    setConvWrong('');
    setShowClue(false);
    setShowAnswer(false);
  }, [cIdx]);

  const resetAllPage18 = useCallback(() => {
    setDStep(0);
    setDevPick(null);
    setPersonPick(null);
    setReasonPick(null);
    setDebateDone({});
    setDebateWrong('');
    setCIdx(0);
    setConvOptByIdx({});
    setConvDone({});
    setConvWrong('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...DEBATE_STEPS.map((s, i) => ({
      key: s.point,
      label: 2 + i,
      title: `${s.section} · ${s.point}`,
      isDone: Boolean(debateDone[i]),
    })),
    ...CAP_CONVERSIONS.map((item, i) => ({
      key: item.id,
      label: 5 + i,
      title: item.isBonus
        ? `Bonus ${i - 5} · ${item.promptLeft}`
        : `Q2 (${item.label}) · ${item.promptLeft}`,
      isBonus: item.isBonus,
      isDone: Boolean(convDone[i]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    if (slideIdx <= DEBATE_STEPS.length) {
      openDebateStep(slideIdx - 1);
      setStage('debate');
      return;
    }
    openConvItem(slideIdx - 1 - DEBATE_STEPS.length);
    setStage('convert');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'debate') {
      if (dStep === 0) setDevPick('1,500 ml');
      else if (dStep === 1) setPersonPick('mary');
      else setReasonPick('400-hundreds');
      setDebateDone((p) => ({ ...p, [dStep]: true }));
      setDebateWrong('');
    } else if (stage === 'convert') {
      const rightOpt =
        current.options.find((o) => o.label === current.answer) ?? {
          label: current.answer,
          valueMl: current.expectedMl,
        };
      setConvOptByIdx((p) => ({ ...p, [cIdx]: rightOpt }));
      setConvDone((p) => ({ ...p, [cIdx]: true }));
      setConvWrong('');
    }
  }, [revealAnswers, stage, dStep, current, cIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-18');
  }, [stage, markCompleted]);

  const handleSelectDev = (opt: string) => {
    if (debateVerified) return;
    setDevPick(opt);
    if (opt === '1,500 ml') {
      setDebateWrong('');
      setDebateDone((p) => ({ ...p, [0]: true }));
      wonAtRef.current = Date.now();
    } else {
      setDebateWrong('First convert 1 L to 1,000 ml, then add the extra 500 ml.');
    }
  };

  const handleSelectPerson = (p: 'daisy' | 'mary') => {
    if (debateVerified) return;
    setPersonPick(p);
    if (p === 'mary') {
      setDebateWrong('');
      setDebateDone((prev) => ({ ...prev, [1]: true }));
      wonAtRef.current = Date.now();
    } else {
      setDebateWrong('Check Daisy’s jar height above — 1,040 ml only adds 40 ml instead of 400 ml!');
    }
  };

  const handleSelectReason = (id: string) => {
    if (debateVerified) return;
    setReasonPick(id);
    if (id === '400-hundreds') {
      setDebateWrong('');
      setDebateDone((prev) => ({ ...prev, [2]: true }));
      wonAtRef.current = Date.now();
    } else {
      setDebateWrong('Check how many ml are in 1 L and which column holds the 4 in 400 ml.');
    }
  };

  const handleDebateNext = () => {
    if (!debateVerified) return;
    if (dStep < DEBATE_STEPS.length - 1) openDebateStep(dStep + 1);
    else {
      openConvItem(0);
      setStage('convert');
    }
  };

  const handleSelectConvOption = (opt: CapConvOption) => {
    if (convVerified) return;
    setConvOptByIdx((p) => ({ ...p, [cIdx]: opt }));
    if (opt.valueMl === current.expectedMl) {
      setConvWrong('');
      setConvDone((p) => ({ ...p, [cIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setConvWrong(`Not "${opt.label}". ${current.clue}`);
    }
  };

  const handleConvNext = useCallback(() => {
    if (!convVerified) return;
    if (cIdx < CAP_CONVERSIONS.length - 1) openConvItem(cIdx + 1);
    else setStage('complete');
  }, [convVerified, cIdx, openConvItem]);

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'debate' && debateVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleDebateNext();
      } else if (stage === 'convert' && convVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleConvNext();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('convert');
      else if (stage === 'convert') {
        if (cIdx > 0) openConvItem(cIdx - 1);
        else {
          openDebateStep(DEBATE_STEPS.length - 1);
          setStage('debate');
        }
      } else if (stage === 'debate') {
        if (dStep > 0) openDebateStep(dStep - 1);
        else setStage('intro');
      } else if (stage === 'intro') prevTopic();
    }
  );

  const litresPart = Math.floor(current.expectedMl / 1000);
  const mlPart = current.expectedMl % 1000;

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
                left={<PdfStageLabel section="Let Us Think" point="Intro" detail="Mary vs Daisy & L ↔ ml" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage18();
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
                  Dev&apos;s Milk, Mary vs Daisy &amp;{' '}
                  <span className="text-blue-600">L ↔ ml</span>
                </>
              }
              description="Spot the place-value trap between 1,400 ml and 1,040 ml, then master zero-trap conversions (a)–(f)."
              ctaLabel="Start Let Us Think"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'debate' && (
          <motion.div
            key={`p18-debate-${dStep}`}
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
                    section={DEBATE_STEPS[dStep].section}
                    point={DEBATE_STEPS[dStep].point}
                  />
                }
                slides={allSlides}
                activeIndex={1 + dStep}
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
                      onClick={resetCurrentDebateStep}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[1.85rem] font-bold text-slate-900 tracking-tight leading-snug">
                {DEBATE_STEPS[dStep].title}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {DEBATE_STEPS[dStep].clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{DEBATE_STEPS[dStep].answer}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-3 max-w-5xl mx-auto w-full" data-no-tap="true">
              {dStep === 0 && (
                <>
                  <div className="flex-1 min-h-0 flex items-center justify-center">
                    <DevMilkVisual selectedOpt={devPick} verified={debateVerified} />
                  </div>
                  <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {['1,050 ml', '1,500 ml', '501 ml', '1,005 ml'].map((opt) => {
                      const selected = devPick === opt;
                      const isRight = debateVerified && opt === '1,500 ml';
                      const wrongPick = !debateVerified && !!debateWrong && selected;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={debateVerified}
                          onClick={() => handleSelectDev(opt)}
                          className={`py-4 px-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums cursor-pointer transition-colors ${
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
                  </div>
                </>
              )}

              {dStep === 1 && (
                <div className="flex-1 min-h-0 flex items-center justify-center">
                  <MaryVsDaisyVisual
                    personPick={personPick}
                    verified={debateVerified}
                    wrong={!!debateWrong}
                    onPick={handleSelectPerson}
                  />
                </div>
              )}

              {dStep === 2 && (
                <div className="flex-1 min-h-0 flex flex-col justify-center gap-6 max-w-3xl mx-auto w-full">
                  {/* Visual Place-Value Contrast Strip */}
                  <div className="flex items-center justify-center gap-6 sm:gap-10">
                    <div className="flex flex-col items-center">
                      <span className="text-base font-bold text-emerald-700 mb-1.5">
                        1 L 400 ml = 1,400 ml
                      </span>
                      <div className="flex items-center gap-2">
                        {[
                          { k: 'Th', v: '1' },
                          { k: 'H', v: '4', hi: 'emerald' },
                          { k: 'T', v: '0' },
                          { k: 'O', v: '0' },
                        ].map((s) => (
                          <div
                            key={s.k}
                            className={`w-12 h-14 rounded-xl border-2 flex flex-col items-center justify-center tabular-nums ${
                              s.hi === 'emerald'
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}
                          >
                            <span className="text-xl font-bold leading-none">{s.v}</span>
                            <span className="text-sm text-slate-500">{s.k}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <span className="text-xl font-bold text-slate-400">vs</span>

                    <div className="flex flex-col items-center">
                      <span className="text-base font-bold text-rose-700 mb-1.5">
                        Daisy: 1,040 ml
                      </span>
                      <div className="flex items-center gap-2">
                        {[
                          { k: 'Th', v: '1' },
                          { k: 'H', v: '0', hi: 'rose' },
                          { k: 'T', v: '4', hi: 'rose' },
                          { k: 'O', v: '0' },
                        ].map((s) => (
                          <div
                            key={s.k}
                            className={`w-12 h-14 rounded-xl border-2 flex flex-col items-center justify-center tabular-nums ${
                              s.hi === 'rose'
                                ? 'bg-rose-50 border-rose-400 text-rose-800'
                                : 'bg-white border-slate-200 text-slate-800'
                            }`}
                          >
                            <span className="text-xl font-bold leading-none">{s.v}</span>
                            <span className="text-sm text-slate-500">{s.k}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 3 Crisp Reason Choices */}
                  <div className="flex flex-col gap-3">
                    {[
                      {
                        id: 'wrong-1',
                        text: '1 L = 100 ml, so 100 + 40 = 140 ml.',
                      },
                      {
                        id: '400-hundreds',
                        text: '1 L = 1,000 ml, and 400 ml puts 4 in the Hundreds place → 1,400 ml.',
                      },
                      {
                        id: 'wrong-2',
                        text: '1,040 ml is right because 40 goes right after the zero.',
                      },
                    ].map((r) => {
                      const selected = reasonPick === r.id;
                      const isRight = debateVerified && r.id === '400-hundreds';
                      const wrongPick = !debateVerified && !!debateWrong && selected;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          disabled={debateVerified}
                          onClick={() => handleSelectReason(r.id)}
                          className={`w-full text-left p-4 rounded-2xl border-2 text-base sm:text-lg font-semibold cursor-pointer transition-colors ${
                            isRight
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                              : wrongPick
                              ? 'bg-rose-50 border-rose-400 text-rose-950'
                              : selected
                              ? 'bg-blue-50 border-blue-600 text-blue-950'
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-900'
                          }`}
                        >
                          {r.text}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {debateWrong && !debateVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{debateWrong}</span>
                  </div>
                ) : debateVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {DEBATE_STEPS[dStep].explanation}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {dStep === 1
                      ? 'Tap Mary or Daisy above to pick who wrote 1 L 400 ml right.'
                      : 'Select the matching option above.'}
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!debateVerified}
                onClick={handleDebateNext}
              >
                {dStep < DEBATE_STEPS.length - 1
                  ? 'Next Question'
                  : 'Next: Q2 Conversions (a–f)'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'convert' && (
          <motion.div
            key={`p18-conv-${cIdx}`}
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
                    section="Let Us Think"
                    point={current.isBonus ? undefined : `Q2 (${current.label})`}
                    isBonus={current.isBonus}
                    bonusNumber={current.isBonus ? cIdx - 5 : undefined}
                    detail={current.direction === 'to-ml' ? 'L & ml → ml' : 'ml → L & ml'}
                  />
                }
                slides={allSlides}
                activeIndex={1 + DEBATE_STEPS.length + cIdx}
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
                      onClick={resetCurrentConvItem}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[1.85rem] font-bold text-slate-900 tracking-tight leading-snug">
                Convert <span className="text-blue-600 tabular-nums">{current.promptLeft}</span> carefully:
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

            {/* Open Full-Width Center Stage: Visual Split + Live Th/H/T/O Slots + 4 Options */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-3 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <ConversionPlaceValueVisual
                  direction={current.direction}
                  promptLeft={current.promptLeft}
                  litresPart={litresPart}
                  mlPart={mlPart}
                  previewVal={convVerified ? current.expectedMl : selectedConvOpt?.valueMl ?? null}
                  verified={convVerified}
                  isWrong={!convVerified && !!convWrong}
                />
              </div>

              {/* 4 Big Selectable Option Cards */}
              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {current.options.map((opt) => {
                  const selected = selectedConvOpt?.label === opt.label;
                  const isRight = convVerified && opt.label === current.answer;
                  const wrongPick = !convVerified && selected && !!convWrong;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={convVerified}
                      onClick={() => handleSelectConvOption(opt)}
                      className={`py-4 px-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                        isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                          : wrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {convWrong && !convVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{convWrong}</span>
                  </div>
                ) : convVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {current.explanation}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Pick the matching conversion below (watch the zero-trap slots!).
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!convVerified}
                onClick={handleConvNext}
              >
                {cIdx < CAP_CONVERSIONS.length - 1 ? 'Next Item' : 'Finish'}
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
              Zero-Trap Capacity <span className="text-emerald-600">Mastered!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              You spotted why 1 L 400 ml = 1,400 ml and converted all L ↔ ml pairs accurately.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-3 divide-x divide-y divide-slate-200 mb-7 overflow-hidden">
              {CAP_CONVERSIONS.slice(0, 6).map((c) => (
                <div key={c.id} className="p-4 flex flex-col items-center">
                  <span className="text-sm font-medium text-slate-500">Item ({c.label})</span>
                  <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums whitespace-nowrap">
                    {c.promptLeft} = {c.answer}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage18();
                  setIntroVisited(true);
                  setStage('debate');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Kiran&apos;s Petrol Pump &amp; Compare
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
