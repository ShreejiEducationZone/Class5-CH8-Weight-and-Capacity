import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Droplets,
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

type Page15Stage = 'intro' | 'play' | 'complete';

const TeaCupSvg: React.FC = () => (
  <svg width="80" height="68" viewBox="0 0 64 54" className="select-none">
    <path d="M12 16 H44 V34 C44 44 37 49 28 49 C19 49 12 44 12 34 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
    <path d="M44 20 H50 C54 20 57 23 57 27 C57 31 54 34 50 34 H44" fill="none" stroke="#92400E" strokeWidth="2.5" />
    <path d="M20 10 Q23 5 20 2 M32 10 Q35 5 32 2" fill="none" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const Bottle1LSvg: React.FC = () => (
  <svg width="70" height="92" viewBox="0 0 56 74" className="select-none">
    <rect x="20" y="3" width="16" height="8" rx="2" fill="#1D4ED8" />
    <path d="M20 11 H36 L43 24 V66 Q43 70 38 70 H18 Q13 70 13 66 V24 Z" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="2.5" />
    <rect x="15" y="34" width="26" height="33" fill="#60A5FA" opacity="0.6" />
    <text x="28" y="54" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E3A8A">1 L</text>
  </svg>
);

const Spoon20MlSvg: React.FC = () => (
  <svg width="96" height="82" viewBox="0 0 78 66" className="select-none">
    <ellipse cx="26" cy="24" rx="16" ry="11" fill="#E2E8F0" stroke="#334155" strokeWidth="2.5" />
    <path d="M39 30 L68 55" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
    <ellipse cx="26" cy="24" rx="9" ry="5.5" fill="#38BDF8" opacity="0.8" />
  </svg>
);

const Bucket20LSvg: React.FC<{ revealed?: boolean }> = ({ revealed = false }) => (
  <svg width="94" height="90" viewBox="0 0 76 74" className="select-none">
    <path d="M18 18 Q38 4 58 18" fill="none" stroke="#475569" strokeWidth="3" />
    <path d="M14 18 H62 L56 64 Q56 68 50 68 H26 Q20 68 20 64 Z" fill="#BFDBFE" stroke="#1E40AF" strokeWidth="2.5" />
    <path d="M17 34 H59 L56 64 H20 Z" fill="#3B82F6" opacity="0.4" />
    <text x="38" y="52" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E3A8A">
      {revealed ? '20 L' : '?'}
    </text>
  </svg>
);

const STEP_META = [
  {
    section: 'Measuring Capacity',
    point: 'Q1 · Tea',
    title: 'Making 2 cups of tea needs about 300 ml of water. Test 1 L vs 500 ml.',
    clue: 'Compare 300 ml with 1,000 ml (1 L) and 500 ml — which one is closer and enough without wasting too much?',
    explanation: '2 cups of tea take about 300 ml. 1 L is 1,000 ml (way too much), while 500 ml is plenty.',
    answerText: '1 L: No · 500 ml: Yes',
  },
  {
    section: 'Measuring Capacity',
    point: 'Q2 · Bucket',
    title: '"A bucket can hold a maximum of 20 ml of water." Is this correct, and which unit fits?',
    clue: 'Compare 20 ml (about 4 teaspoons) to a full bucket. Big water containers use a larger unit than ml.',
    explanation: '20 ml is barely 4 teaspoons of water. A full bucket holds about 20 litres (L).',
    answerText: 'Correct: No · Unit: litres (L)',
  },
  {
    section: 'Big to Small, Small to Big',
    point: "Q1 · Ramiz's Bottle",
    title: 'Ramiz drinks two 500 ml bottles at school. Pour both bottles into the 3D jug!',
    clue: 'Add the two 500 ml bottles, then remember how many ml make 1 litre.',
    explanation: '500 ml + 500 ml = 1,000 ml, which is equal to 1 litre (1 L).',
    answerText: '2 bottles = 1,000 ml = 1 L',
  },
  {
    section: 'Big to Small, Small to Big',
    point: "Q2 · Muskaan's Goal",
    title: 'Muskaan drinks 3 L in a day. Refill her 500 ml bottle until she reaches 3 L!',
    clue: 'Convert 3 litres into millilitres using 1 L = 1,000 ml.',
    explanation: 'Each litre takes two 500 ml refills, so 3 L = 6 refills = 3,000 ml.',
    answerText: '6 refills = 3,000 ml',
  },
];

export const Page15: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page15Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [stepIdx, setStepIdx] = useState<number>(0);

  // Step 0: Tea
  const [tea1Pick, setTea1Pick] = useState<'yes' | 'no' | null>(null);
  const [tea500Pick, setTea500Pick] = useState<'yes' | 'no' | null>(null);

  // Step 1: Bucket
  const [bucketCorrectPick, setBucketCorrectPick] = useState<'yes' | 'no' | null>(null);
  const [bucketUnitPick, setBucketUnitPick] = useState<'ml' | 'l' | 'kg' | null>(null);

  // Step 2: Ramiz 3D Pour
  const [ramizPoured, setRamizPoured] = useState<number>(0);
  const [ramizPick, setRamizPick] = useState<number | null>(null);

  // Step 3: Muskaan 3D Pour
  const [muskaanPoured, setMuskaanPoured] = useState<number>(0);
  const [muskaanPick, setMuskaanPick] = useState<number | null>(null);

  const [doneMap, setDoneMap] = useState<Record<number, boolean>>({});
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

  const verified = Boolean(doneMap[stepIdx]);

  const openStep = (idx: number) => {
    setStepIdx(idx);
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(revealAnswers);
  };

  const resetCurrentStep = () => {
    setDoneMap((p) => {
      const next = { ...p };
      delete next[stepIdx];
      return next;
    });
    if (stepIdx === 0) {
      setTea1Pick(null);
      setTea500Pick(null);
    } else if (stepIdx === 1) {
      setBucketCorrectPick(null);
      setBucketUnitPick(null);
    } else if (stepIdx === 2) {
      setRamizPoured(0);
      setRamizPick(null);
    } else if (stepIdx === 3) {
      setMuskaanPoured(0);
      setMuskaanPick(null);
    }
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetAllPage15 = () => {
    setStepIdx(0);
    setTea1Pick(null);
    setTea500Pick(null);
    setBucketCorrectPick(null);
    setBucketUnitPick(null);
    setRamizPoured(0);
    setRamizPick(null);
    setMuskaanPoured(0);
    setMuskaanPick(null);
    setDoneMap({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...STEP_META.map((m, i) => ({
      key: `${m.section}-${m.point}`,
      label: 2 + i,
      title: `${m.section} · ${m.point}`,
      isDone: Boolean(doneMap[i]),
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
    if (!revealAnswers || stage !== 'play') return;
    setShowAnswer(true);
    setWrongMsg('');
    if (stepIdx === 0) {
      setTea1Pick('no');
      setTea500Pick('yes');
    } else if (stepIdx === 1) {
      setBucketCorrectPick('no');
      setBucketUnitPick('l');
    } else if (stepIdx === 2) {
      setRamizPoured(2);
      setRamizPick(1);
    } else if (stepIdx === 3) {
      setMuskaanPoured(6);
      setMuskaanPick(3000);
    }
    setDoneMap((p) => ({ ...p, [stepIdx]: true }));
  }, [revealAnswers, stage, stepIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-15');
  }, [stage, markCompleted]);

  const canCheck =
    stepIdx === 0
      ? tea1Pick !== null && tea500Pick !== null
      : stepIdx === 1
      ? bucketCorrectPick !== null && bucketUnitPick !== null
      : stepIdx === 2
      ? ramizPoured === 2 && ramizPick !== null
      : muskaanPoured === 6 && muskaanPick !== null;

  const handleAction = () => {
    if (verified) {
      if (stepIdx < STEP_META.length - 1) openStep(stepIdx + 1);
      else setStage('complete');
      return;
    }

    if (!canCheck) return;

    if (stepIdx === 0) {
      if (tea1Pick === 'no' && tea500Pick === 'yes') {
        setWrongMsg('');
        setDoneMap((p) => ({ ...p, [0]: true }));
        wonAtRef.current = Date.now();
      } else if (tea1Pick !== 'no') {
        setWrongMsg('1 L is 1,000 ml — that would fill about 6 cups! Think if we really need that much for 2 cups.');
      } else {
        setWrongMsg('Think: 2 cups need about 300 ml — can 500 ml hold that?');
      }
    } else if (stepIdx === 1) {
      if (bucketCorrectPick === 'no' && bucketUnitPick === 'l') {
        setWrongMsg('');
        setDoneMap((p) => ({ ...p, [1]: true }));
        wonAtRef.current = Date.now();
      } else if (bucketCorrectPick !== 'no') {
        setWrongMsg('20 ml is just 4 teaspoons of water — far too tiny for a bucket.');
      } else if (bucketUnitPick === 'kg') {
        setWrongMsg('kg measures weight, not liquid capacity.');
      } else {
        setWrongMsg('Remember: ml is for tiny spoons/cups; big containers like buckets use a larger unit.');
      }
    } else if (stepIdx === 2) {
      if (ramizPick === 1) {
        setWrongMsg('');
        setDoneMap((p) => ({ ...p, [2]: true }));
        wonAtRef.current = Date.now();
      } else {
        setWrongMsg('Remember: 1,000 ml equals 1 litre — how many litres did Ramiz drink?');
      }
    } else {
      if (muskaanPick === 3000) {
        setWrongMsg('');
        setDoneMap((p) => ({ ...p, [3]: true }));
        wonAtRef.current = Date.now();
      } else {
        setWrongMsg('Convert litres to ml: multiply 3 L by 1,000.');
      }
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'play' && verified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleAction();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('play');
      else if (stage === 'play') {
        if (stepIdx > 0) openStep(stepIdx - 1);
        else setStage('intro');
      } else if (stage === 'intro') prevTopic();
    }
  );

  const meta = STEP_META[stepIdx];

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
                left={<PdfStageLabel section="Measuring Capacity" point="Intro" detail="Millilitres & Litres" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage15();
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
                  Measuring Capacity:{' '}
                  <span className="text-blue-600">Millilitres &amp; Litres</span>
                </>
              }
              description="Test everyday tea cups and buckets, then pour real 500 ml bottles into a 3D jug with Ramiz and Muskaan."
              ctaLabel="Start Capacity Lab"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p15-${stepIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-col gap-2">
              <LessonTopBar
                left={<PdfStageLabel section={meta.section} point={meta.point} />}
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

              <h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-slate-900 tracking-tight leading-snug">
                {meta.title}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-base" data-no-tap="true">
                {showClue && (
                  <div className="px-4 py-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {meta.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-4 py-2 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{meta.answerText}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center Visual Stage */}
            <div className="flex-1 min-h-0 flex items-center justify-center py-3" data-no-tap="true">
              {stepIdx === 0 && (
                <div className="w-full max-w-4xl flex flex-col lg:flex-row items-center gap-10">
                  {/* 2D Visual Comparison */}
                  <div className="flex-1 flex items-center justify-center gap-10">
                    <div className="flex flex-col items-center text-center">
                      <div className="flex items-center gap-2">
                        <TeaCupSvg />
                        <TeaCupSvg />
                      </div>
                      <span className="text-xl sm:text-2xl font-bold text-slate-900 mt-3">2 Cups ≈ 300 ml</span>
                      <span className="text-base text-slate-500 mt-0.5">About half of 500 ml</span>
                    </div>
                    <span className="text-2xl font-bold text-slate-400">vs</span>
                    <div className="flex flex-col items-center text-center">
                      <Bottle1LSvg />
                      <span className="text-xl sm:text-2xl font-bold text-blue-700 mt-3">1 L = 1,000 ml</span>
                      <span className="text-base text-slate-500 mt-0.5">
                        {verified ? 'Fills ~6 cups' : '1,000 ml bottle'}
                      </span>
                    </div>
                  </div>

                  {/* Clean Two Decisions */}
                  <div className="w-full lg:w-[420px] shrink-0 flex flex-col gap-5 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-8">
                    <div>
                      <div className="text-lg sm:text-xl font-semibold text-slate-800 mb-3">
                        1. Do we need <strong>1 L</strong> of water for 2 cups?
                      </div>
                      <div className="grid grid-cols-2 gap-3.5">
                        {(['yes', 'no'] as const).map((ans) => {
                          const selected = tea1Pick === ans;
                          const isRight = verified && ans === 'no';
                          const isWrongPick = !verified && !!wrongMsg && selected && ans !== 'no';
                          return (
                            <button
                              key={ans}
                              type="button"
                              disabled={verified}
                              onClick={() => {
                                setTea1Pick(ans);
                                setWrongMsg('');
                              }}
                              className={`py-4 rounded-xl border-2 text-xl font-bold capitalize cursor-pointer transition-colors ${
                                isRight
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : isWrongPick
                                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                              }`}
                            >
                              {ans}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-lg sm:text-xl font-semibold text-slate-800 mb-3">
                        2. Is <strong>500 ml</strong> of water enough for 2 cups?
                      </div>
                      <div className="grid grid-cols-2 gap-3.5">
                        {(['yes', 'no'] as const).map((ans) => {
                          const selected = tea500Pick === ans;
                          const isRight = verified && ans === 'yes';
                          const isWrongPick = !verified && !!wrongMsg && selected && ans !== 'yes';
                          return (
                            <button
                              key={ans}
                              type="button"
                              disabled={verified}
                              onClick={() => {
                                setTea500Pick(ans);
                                setWrongMsg('');
                              }}
                              className={`py-4 rounded-xl border-2 text-xl font-bold capitalize cursor-pointer transition-colors ${
                                isRight
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : isWrongPick
                                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                              }`}
                            >
                              {ans}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {stepIdx === 1 && (
                <div className="w-full max-w-4xl flex flex-col lg:flex-row items-center gap-10">
                  <div className="flex-1 flex items-center justify-center gap-10">
                    <div className="flex flex-col items-center text-center">
                      <Spoon20MlSvg />
                      <span className="text-xl sm:text-2xl font-bold text-rose-700 mt-3">20 ml ≈ 4 teaspoons</span>
                      <span className="text-base text-slate-500 mt-0.5">Tiny sip!</span>
                    </div>
                    <span className="text-2xl font-bold text-slate-400">vs</span>
                    <div className="flex flex-col items-center text-center">
                      <Bucket20LSvg revealed={verified} />
                      <span className="text-xl sm:text-2xl font-bold text-blue-700 mt-3">
                        {verified ? 'Bucket = 20 L' : 'Real Bucket'}
                      </span>
                      <span className="text-base text-slate-500 mt-0.5">
                        {verified ? '20,000 ml capacity' : 'Much larger than 4 teaspoons'}
                      </span>
                    </div>
                  </div>

                  <div className="w-full lg:w-[420px] shrink-0 flex flex-col gap-5 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-8">
                    <div>
                      <div className="text-lg sm:text-xl font-semibold text-slate-800 mb-3">
                        1. Is &ldquo;20 ml&rdquo; for a bucket correct?
                      </div>
                      <div className="grid grid-cols-2 gap-3.5">
                        {(['yes', 'no'] as const).map((ans) => {
                          const selected = bucketCorrectPick === ans;
                          const isRight = verified && ans === 'no';
                          const isWrongPick = !verified && !!wrongMsg && selected && ans !== 'no';
                          return (
                            <button
                              key={ans}
                              type="button"
                              disabled={verified}
                              onClick={() => {
                                setBucketCorrectPick(ans);
                                setWrongMsg('');
                              }}
                              className={`py-4 rounded-xl border-2 text-xl font-bold capitalize cursor-pointer transition-colors ${
                                isRight
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : isWrongPick
                                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                              }`}
                            >
                              {ans}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-lg sm:text-xl font-semibold text-slate-800 mb-3">
                        2. Which unit should be used?
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {(
                          [
                            { id: 'ml', label: 'ml' },
                            { id: 'l', label: 'litres (L)' },
                            { id: 'kg', label: 'kg' },
                          ] as const
                        ).map((u) => {
                          const selected = bucketUnitPick === u.id;
                          const isRight = verified && u.id === 'l';
                          const isWrongPick = !verified && !!wrongMsg && selected && u.id !== 'l';
                          return (
                            <button
                              key={u.id}
                              type="button"
                              disabled={verified}
                              onClick={() => {
                                setBucketUnitPick(u.id);
                                setWrongMsg('');
                              }}
                              className={`py-4 rounded-xl border-2 text-lg sm:text-xl font-bold cursor-pointer transition-colors ${
                                isRight
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : isWrongPick
                                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                              }`}
                            >
                              {u.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {stepIdx === 2 && (
                <div className="w-full h-full flex flex-col lg:flex-row items-center gap-8 max-w-5xl">
                  <div className="flex-1 w-full h-[250px] sm:h-[320px] lg:h-full">
                    <Capacity3D
                      mode="pour"
                      filledMl={ramizPoured * 500}
                      maxMl={1000}
                      pourCount={ramizPoured}
                    />
                  </div>

                  <div className="w-full lg:w-[410px] shrink-0 flex flex-col gap-5">
                    <button
                      type="button"
                      disabled={ramizPoured >= 2 || verified}
                      onClick={() => {
                        setRamizPoured((p) => Math.min(2, p + 1));
                        setWrongMsg('');
                      }}
                      className="w-full py-4 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-lg inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-45"
                    >
                      <Droplets size={20} />
                      <span>
                        {ramizPoured < 2
                          ? `Pour Bottle #${ramizPoured + 1} (+500 ml)`
                          : '2 Bottles Poured (1,000 ml)'}
                      </span>
                    </button>

                    <div className="text-xl sm:text-2xl font-bold text-slate-800 tabular-nums text-center">
                      {ramizPoured >= 1 ? '500 ml' : '___ ml'} +{' '}
                      {ramizPoured >= 2 ? '500 ml' : '___ ml'} ={' '}
                      <span className="text-blue-700">
                        {ramizPoured === 2 ? '1,000 ml' : '___ ml'}
                      </span>
                    </div>

                    <div>
                      <div className="text-lg sm:text-xl font-semibold text-slate-800 mb-3">
                        Ramiz drinks ___ L in a day:
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {[2, 1, 10].map((v) => {
                          const selected = ramizPick === v;
                          const isRight = verified && v === 1;
                          const isWrongPick = !verified && !!wrongMsg && selected && v !== 1;
                          return (
                            <button
                              key={v}
                              type="button"
                              disabled={verified || ramizPoured < 2}
                              onClick={() => {
                                setRamizPick(v);
                                setWrongMsg('');
                              }}
                              className={`py-4 rounded-xl border-2 text-xl font-bold cursor-pointer transition-colors ${
                                ramizPoured < 2
                                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : isRight
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : isWrongPick
                                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                              }`}
                            >
                              {v} L
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {stepIdx === 3 && (
                <div className="w-full h-full flex flex-col lg:flex-row items-center gap-8 max-w-5xl">
                  <div className="flex-1 w-full h-[250px] sm:h-[320px] lg:h-full">
                    <Capacity3D
                      mode="pour"
                      filledMl={muskaanPoured * 500}
                      maxMl={3000}
                      pourCount={muskaanPoured}
                      hideFilledMl={!verified}
                    />
                  </div>

                  <div className="w-full lg:w-[410px] shrink-0 flex flex-col gap-5">
                    <button
                      type="button"
                      disabled={muskaanPoured >= 6 || verified}
                      onClick={() => {
                        setMuskaanPoured((p) => Math.min(6, p + 1));
                        setWrongMsg('');
                      }}
                      className="w-full py-4 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-lg inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-45"
                    >
                      <Droplets size={20} />
                      <span>
                        {muskaanPoured < 6
                          ? `Refill #${muskaanPoured + 1} (+500 ml)`
                          : '3 Litres Reached (6 Refills)'}
                      </span>
                    </button>

                    <div className="text-xl sm:text-2xl font-bold text-slate-800 tabular-nums text-center">
                      Refills: <span className="text-blue-700">{muskaanPoured} / 6</span> ·{' '}
                      {verified
                        ? `${(muskaanPoured * 500).toLocaleString()} ml`
                        : `${(muskaanPoured * 0.5).toFixed(1).replace('.0', '')} L poured`}
                    </div>

                    <div>
                      <div className="text-lg sm:text-xl font-semibold text-slate-800 mb-3">
                        Muskaan drinks ___ ml in a day:
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {[300, 1500, 3000].map((v) => {
                          const selected = muskaanPick === v;
                          const isRight = verified && v === 3000;
                          const isWrongPick = !verified && !!wrongMsg && selected && v !== 3000;
                          return (
                            <button
                              key={v}
                              type="button"
                              disabled={verified || muskaanPoured < 6}
                              onClick={() => {
                                setMuskaanPick(v);
                                setWrongMsg('');
                              }}
                              className={`py-4 rounded-xl border-2 text-lg sm:text-xl font-bold cursor-pointer tabular-nums transition-colors ${
                                muskaanPoured < 6
                                  ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : isRight
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : isWrongPick
                                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                              }`}
                            >
                              {v.toLocaleString()} ml
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {wrongMsg && !verified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{wrongMsg}</span>
                  </div>
                ) : verified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {meta.explanation}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {stepIdx >= 2 && !canCheck
                      ? 'Pour all 500 ml bottles into the 3D jug, pick your answer, then click Check.'
                      : 'Select your choices, then click Check.'}
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={!verified && !canCheck} onClick={handleAction}>
                {verified
                  ? stepIdx < STEP_META.length - 1
                    ? 'Next Step'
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
              1 Litre = <span className="text-emerald-600">1,000 ml!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              You compared ml and litres for tea cups, buckets, and water bottles.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-200 mb-7 overflow-hidden">
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">2 Tea Cups</span>
                <span className="text-base font-bold text-emerald-700 mt-1">~300 ml</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Bucket Unit</span>
                <span className="text-base font-bold text-emerald-700 mt-1">20 L</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Ramiz (2 × 500 ml)</span>
                <span className="text-base font-bold text-emerald-700 mt-1">1 L</span>
              </div>
              <div className="p-4 flex flex-col items-center">
                <span className="text-sm font-medium text-slate-500">Muskaan (6 × 500 ml)</span>
                <span className="text-base font-bold text-emerald-700 mt-1">3,000 ml</span>
              </div>
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage15();
                  setIntroVisited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Graduated Jars Total Capacity
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
