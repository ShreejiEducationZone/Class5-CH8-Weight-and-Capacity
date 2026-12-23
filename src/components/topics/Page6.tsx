import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Eye,
  Lightbulb,
  RotateCcw,
  Scale,
  XCircle,
} from 'lucide-react';
import { useMascot } from '../../context/MascotContext';
import { useAppContext } from '../../context/AppContext';
import { useDoubleTapHandler } from '../../hooks/useTapNavigation';
import { Mascot3D } from '../mascot/Mascot3D';
import { ActionButton } from '../ui/ActionButton';
import { IntroHero } from '../ui/IntroHero';
import { LessonTopBar, PdfStageLabel } from '../ui/SlideNav';
import { Balance3D } from '../3d/Balance3D';

type Page6Stage = 'intro' | 'picnic' | 'compare' | 'complete';

interface FruitItem {
  id: 'watermelon' | 'mangoes' | 'pineapple' | 'apples';
  name: string;
  weightLabel: string;
  grams: number;
}

const FRUITS: FruitItem[] = [
  { id: 'apples', name: 'Apples', weightLabel: '1 kg 250 g', grams: 1250 },
  { id: 'watermelon', name: 'Watermelon', weightLabel: '3 kg', grams: 3000 },
  { id: 'pineapple', name: 'Pineapple', weightLabel: '1 kg 750 g', grams: 1750 },
  { id: 'mangoes', name: 'Mangoes', weightLabel: '2 kg', grams: 2000 },
];

const DESCENDING_ORDER: FruitItem['id'][] = ['watermelon', 'mangoes', 'pineapple', 'apples'];

const FruitIllustration: React.FC<{ id: FruitItem['id']; size?: number }> = ({ id, size = 56 }) => {
  switch (id) {
    case 'watermelon':
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0">
          <ellipse cx="24" cy="25" rx="18" ry="15" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
          <path d="M14 13 Q18 25 14 37" stroke="#14532D" strokeWidth="2" fill="none" />
          <path d="M24 10 Q27 25 24 40" stroke="#14532D" strokeWidth="2" fill="none" />
          <path d="M34 13 Q30 25 34 37" stroke="#14532D" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'pineapple':
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0">
          <path d="M24 5 L19 15 L24 12 L29 15 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
          <path d="M17 9 L21 16 L27 16 L31 9 L24 13 Z" fill="#22C55E" stroke="#14532D" strokeWidth="1.5" />
          <ellipse cx="24" cy="29" rx="11" ry="13" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <path d="M16 23 L32 35 M16 35 L32 23" stroke="#B45309" strokeWidth="1.5" />
        </svg>
      );
    case 'apples':
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0">
          <path d="M24 13 Q26 7 31 8" stroke="#15803D" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="28" cy="10" rx="4" ry="2.2" fill="#22C55E" />
          <path
            d="M24 16 C17 12 10 18 11 27 C12 36 18 41 24 39 C30 41 36 36 37 27 C38 18 31 12 24 16 Z"
            fill="#EF4444"
            stroke="#991B1B"
            strokeWidth="2"
          />
        </svg>
      );
    case 'mangoes':
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} className="shrink-0">
          <path d="M26 10 Q28 6 32 7" stroke="#78350F" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path
            d="M26 12 C34 12 38 19 35 28 C32 37 22 41 16 37 C11 33 13 24 18 18 C21 14 23 12 26 12 Z"
            fill="#FACC15"
            stroke="#A16207"
            strokeWidth="2"
          />
          <circle cx="29" cy="19" r="3.5" fill="#FB923C" opacity="0.55" />
        </svg>
      );
  }
};

interface ComparePair {
  id: string;
  label: string;
  leftText: string;
  rightText: string;
  leftG: number;
  rightG: number;
  answer: '<' | '=' | '>';
  explain: string;
  isBonus?: boolean;
}

const COMPARE_PAIRS: ComparePair[] = [
  {
    id: 'a',
    label: 'a',
    leftText: '1 kg 600 g',
    rightText: '1,700 g',
    leftG: 1600,
    rightG: 1700,
    answer: '<',
    explain: '1 kg 600 g = 1,600 g, which is less than 1,700 g.',
  },
  {
    id: 'b',
    label: 'b',
    leftText: '1 kg 600 g',
    rightText: '1 kg 60 g',
    leftG: 1600,
    rightG: 1060,
    answer: '>',
    explain: '1 kg 600 g = 1,600 g, whereas 1 kg 60 g = 1,060 g.',
  },
  {
    id: 'c',
    label: 'c',
    leftText: '10 kg 35 g',
    rightText: '10,035 g',
    leftG: 10035,
    rightG: 10035,
    answer: '=',
    explain: '10 kg = 10,000 g. Adding 35 g gives 10,035 g — an exact match.',
  },
  {
    id: 'd',
    label: 'd',
    leftText: '1 kg 600 g',
    rightText: '2 kg 500 g',
    leftG: 1600,
    rightG: 2500,
    answer: '<',
    explain: 'Compare kg first: 1 kg < 2 kg, so 1 kg 600 g < 2 kg 500 g.',
  },
  {
    id: 'e',
    label: 'e',
    leftText: '5 kg 50 g',
    rightText: '4 kg 500 g',
    leftG: 5050,
    rightG: 4500,
    answer: '>',
    explain: '5 kg 50 g = 5,050 g > 4 kg 500 g = 4,500 g (5 kg is greater than 4 kg).',
  },
  {
    id: 'f',
    label: 'f',
    leftText: '900 g + 7,000 g',
    rightText: '7 kg + 900 g',
    leftG: 7900,
    rightG: 7900,
    answer: '=',
    explain: '7,000 g is 7 kg. Both sides equal 7,900 g (7 kg 900 g).',
  },
  {
    id: 'g',
    label: '7',
    leftText: '3 kg 5 g',
    rightText: '3,050 g',
    leftG: 3005,
    rightG: 3050,
    answer: '<',
    explain: '3 kg 5 g = 3,005 g, which is less than 3,050 g (3 kg 50 g).',
    isBonus: true,
  },
  {
    id: 'h',
    label: '8',
    leftText: '8 kg + 40 g',
    rightText: '8,040 g',
    leftG: 8040,
    rightG: 8040,
    answer: '=',
    explain: '8,000 g + 40 g = 8,040 g — both sides are equal.',
    isBonus: true,
  },
];

export const Page6: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page6Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: Strict 1-by-1 Picnic Steps (0: heaviest, 1: lightest, 2: descending order)
  const [picnicStep, setPicnicStep] = useState<0 | 1 | 2>(0);
  const [picnicDone, setPicnicDone] = useState<Record<number, boolean>>({});
  const [pendingPickByStep, setPendingPickByStep] = useState<Record<number, FruitItem['id'] | null>>({});
  const [pendingPick, setPendingPick] = useState<FruitItem['id'] | null>(null);
  const [slots, setSlots] = useState<(FruitItem['id'] | null)[]>([null, null, null, null]);
  const [pickedFruit, setPickedFruit] = useState<FruitItem['id'] | null>(null);
  const [dragFruit, setDragFruit] = useState<FruitItem['id'] | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [picnicVerified, setPicnicVerified] = useState<boolean>(false);
  const [picnicWrong, setPicnicWrong] = useState<string>('');
  const [showGramsHint, setShowGramsHint] = useState<boolean>(false);

  // Stage 2: 3D Compare Pairs 1-by-1
  const [cmpIdx, setCmpIdx] = useState<number>(0);
  const [cmpDone, setCmpDone] = useState<Record<number, boolean>>({});
  const [signByIdx, setSignByIdx] = useState<Record<number, '<' | '=' | '>' | null>>({});
  const [pendingSign, setPendingSign] = useState<'<' | '=' | '>' | null>(null);
  const [cmpVerified, setCmpVerified] = useState<boolean>(false);
  const [cmpWrong, setCmpWrong] = useState<string>('');
  const [showGramsCompare, setShowGramsCompare] = useState<boolean>(false);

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

  const currentPair = COMPARE_PAIRS[cmpIdx];

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: "Intro: Harpreet's Picnic",
      isDone: introVisited,
    },
    ...[0, 1, 2].map((s) => ({
      key: `picnic-${s}`,
      label: s + 2,
      title: `Q1 (${['a', 'b', 'c'][s]})`,
      isDone: Boolean(picnicDone[s]),
    })),
    ...COMPARE_PAIRS.map((p, idx) => ({
      key: `cmp-${p.id}`,
      label: idx + 5,
      title: p.isBonus ? `Bonus ${idx - 5}: ${p.leftText} vs ${p.rightText}` : `Q2 (${p.label}): ${p.leftText} vs ${p.rightText}`,
      isBonus: p.isBonus,
      isDone: Boolean(cmpDone[idx]),
    })),
  ];

  const resetAllPage6 = () => {
    setPicnicStep(0);
    setPicnicDone({});
    setPendingPickByStep({});
    setPendingPick(null);
    setSlots([null, null, null, null]);
    setPickedFruit(null);
    setDragFruit(null);
    setDragOverSlot(null);
    setPicnicVerified(false);
    setPicnicWrong('');
    setShowGramsHint(false);
    setCmpIdx(0);
    setCmpDone({});
    setSignByIdx({});
    setPendingSign(null);
    setCmpVerified(false);
    setCmpWrong('');
    setShowGramsCompare(false);
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentPicnicStep = () => {
    if (picnicStep < 2) {
      setPendingPick(null);
      setPendingPickByStep((p) => {
        const next = { ...p };
        delete next[picnicStep];
        return next;
      });
    } else {
      setSlots([null, null, null, null]);
      setPickedFruit(null);
      setDragFruit(null);
      setDragOverSlot(null);
    }
    setPicnicVerified(false);
    setPicnicWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setPicnicDone((p) => {
      if (!p[picnicStep]) return p;
      const next = { ...p };
      delete next[picnicStep];
      return next;
    });
  };

  const resetCurrentCompareStep = () => {
    setPendingSign(null);
    setSignByIdx((p) => {
      const next = { ...p };
      delete next[cmpIdx];
      return next;
    });
    setCmpVerified(false);
    setCmpWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setCmpDone((p) => {
      if (!p[cmpIdx]) return p;
      const next = { ...p };
      delete next[cmpIdx];
      return next;
    });
  };

  const jumpToSlide = (slideIdx: number) => {
    setShowClue(false);
    setShowAnswer(false);
    setPicnicWrong('');
    setCmpWrong('');

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }

    setIntroVisited(true);

    if (slideIdx <= 3) {
      const nextStep = (slideIdx - 1) as 0 | 1 | 2;
      const done = Boolean(picnicDone[nextStep]);
      setPicnicStep(nextStep);
      setPicnicVerified(done);
      setPickedFruit(null);
      setDragFruit(null);
      setDragOverSlot(null);
      if (nextStep < 2) {
        setPendingPick(done ? (nextStep === 0 ? 'watermelon' : 'apples') : (pendingPickByStep[nextStep] ?? null));
      } else if (done) {
        setSlots([...DESCENDING_ORDER]);
      }
      setStage('picnic');
      return;
    }

    const nextCmpIdx = Math.min(COMPARE_PAIRS.length - 1, slideIdx - 4);
    const pair = COMPARE_PAIRS[nextCmpIdx];
    const done = Boolean(cmpDone[nextCmpIdx]);
    setCmpIdx(nextCmpIdx);
    setCmpVerified(done);
    setPendingSign(done ? pair.answer : (signByIdx[nextCmpIdx] ?? null));
    setStage('compare');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'picnic') {
      if (picnicStep === 0) setPendingPick('watermelon');
      else if (picnicStep === 1) setPendingPick('apples');
      else setSlots([...DESCENDING_ORDER]);
      setPicnicVerified(true);
      setPicnicDone((p) => ({ ...p, [picnicStep]: true }));
      setPicnicWrong('');
    } else if (stage === 'compare') {
      setPendingSign(currentPair.answer);
      setCmpVerified(true);
      setCmpDone((p) => ({ ...p, [cmpIdx]: true }));
      setCmpWrong('');
    }
  }, [revealAnswers, stage, picnicStep, currentPair, cmpIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-6');
  }, [stage, markCompleted]);

  const handlePicnicAction = () => {
    if (picnicVerified) {
      jumpToSlide(picnicStep + 2);
      return;
    }

    if (picnicStep === 0) {
      if (!pendingPick) return;
      if (pendingPick === 'watermelon') {
        setPicnicWrong('');
        setPicnicVerified(true);
        setPicnicDone((p) => ({ ...p, 0: true }));
        wonAtRef.current = Date.now();
      } else {
        setPicnicWrong('Compare all four weights in grams (1 kg = 1,000 g) — choose the fruit with the most grams.');
      }
    } else if (picnicStep === 1) {
      if (!pendingPick) return;
      if (pendingPick === 'apples') {
        setPicnicWrong('');
        setPicnicVerified(true);
        setPicnicDone((p) => ({ ...p, 1: true }));
        wonAtRef.current = Date.now();
      } else {
        setPicnicWrong('Compare the two 1 kg fruits carefully — check which one has fewer extra grams.');
      }
    } else {
      if (slots.some((s) => !s)) {
        setPicnicWrong('Fill all 4 order slots (#1 heaviest to #4 lightest) first.');
        return;
      }
      const ok = slots.every((s, idx) => s === DESCENDING_ORDER[idx]);
      if (ok) {
        setPicnicWrong('');
        setPicnicVerified(true);
        setPicnicDone((p) => ({ ...p, 2: true }));
        wonAtRef.current = Date.now();
      } else {
        setPicnicWrong('Not in descending order yet. Turn on "Show Grams" and rank from largest to smallest.');
      }
    }
  };

  const placeFruitInSlot = (fruitId: FruitItem['id'], slotIdx: number) => {
    if (picnicVerified) return;
    setPicnicWrong('');
    setSlots((prev) => {
      const next = [...prev];
      const existingSlot = next.indexOf(fruitId);
      const displaced = next[slotIdx];
      if (existingSlot !== -1) {
        next[existingSlot] = displaced;
      }
      next[slotIdx] = fruitId;
      return next;
    });
    setPickedFruit(null);
    setDragFruit(null);
    setDragOverSlot(null);
  };

  const handleSlotTap = (slotIdx: number) => {
    if (picnicVerified) return;
    setPicnicWrong('');
    if (slots[slotIdx] && !pickedFruit) {
      const next = [...slots];
      next[slotIdx] = null;
      setSlots(next);
      return;
    }
    if (!pickedFruit) return;
    placeFruitInSlot(pickedFruit, slotIdx);
  };

  const handleCompareAction = () => {
    if (cmpVerified) {
      if (cmpIdx < COMPARE_PAIRS.length - 1) {
        jumpToSlide(cmpIdx + 5);
      } else {
        setStage('complete');
      }
      return;
    }
    if (!pendingSign) return;
    if (pendingSign === currentPair.answer) {
      setCmpWrong('');
      setCmpVerified(true);
      setCmpDone((p) => ({ ...p, [cmpIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setCmpWrong(
        `Not "${pendingSign}". Convert both sides to grams (1 kg = 1,000 g) and compare again.`
      );
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'picnic' && picnicVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handlePicnicAction();
      } else if (stage === 'compare' && cmpVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleCompareAction();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(allSlides.length - 1);
      else if (stage === 'compare') jumpToSlide(cmpIdx + 3);
      else if (stage === 'picnic') jumpToSlide(picnicStep);
      else if (stage === 'intro') prevTopic();
    }
  );

  const picnicMeta = [
    {
      tag: 'Q1 (a) · Heaviest Fruit',
      title: 'Harpreet brings fruits for a picnic. Which fruit has the highest weight?',
      sub: 'Tap a fruit card below, then click Check.',
      clue: 'Convert kg to grams (1 kg = 1,000 g) to compare all four picnic fruits.',
      ans: 'Watermelon (3 kg = 3,000 g)',
    },
    {
      tag: 'Q1 (b) · Lightest Fruit',
      title: 'Which picnic fruit has the least weight?',
      sub: 'Tap the lightest fruit card, then click Check.',
      clue: 'Compare the two 1 kg fruits and check which has fewer extra grams.',
      ans: 'Apples (1 kg 250 g = 1,250 g)',
    },
    {
      tag: 'Q1 (c) · Descending Order',
      title: 'Arrange Harpreet’s picnic fruits in descending order of weight',
      sub: 'Tap a fruit first, then tap its numbered position (#1 to #4).',
      clue: 'Convert each fruit to grams first, then arrange from largest to smallest.',
      ans: 'Watermelon > Mangoes > Pineapple > Apples',
    },
  ][picnicStep];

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
                    section="Comparison between Different Weights"
                    point="Intro"
                    detail="Harpreet's Picnic"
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
                      resetAllPage6();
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
                  Compare Weights: <span className="text-blue-600">Harpreet&apos;s Picnic</span>
                </>
              }
              description={
                <>
                  Find the heaviest and lightest picnic fruits one step at a time, then test mixed weights on the 3D pan balance using{' '}
                  <strong className="text-slate-900">&lt;, =, &gt;</strong>.
                </>
              }
              ctaLabel="Unpack the Picnic Basket"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'picnic' && (
          <motion.div
            key={`picnic-${picnicStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-col gap-2">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="Comparison between Different Weights"
                    point={['Q1 (a)', 'Q1 (b)', 'Q1 (c)'][picnicStep]}
                    detail={['Heaviest Fruit', 'Lightest Fruit', 'Descending Order'][picnicStep]}
                  />
                }
                slides={allSlides}
                activeIndex={1 + picnicStep}
                onSelectSlide={jumpToSlide}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => setShowGramsHint((h) => !h)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors ${
                        showGramsHint
                          ? 'bg-blue-50 border-blue-300 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Scale size={15} />
                      <span>{showGramsHint ? 'Hide Grams' : 'Show Grams'}</span>
                    </button>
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
                      onClick={resetCurrentPicnicStep}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                {picnicMeta.title}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {picnicMeta.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{picnicMeta.ans}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center Stage */}
            <div className="flex-1 min-h-0 flex flex-col justify-center gap-7 py-4 max-w-4xl mx-auto w-full" data-no-tap="true">
              {picnicStep < 2 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {FRUITS.map((f) => {
                    const selected = pendingPick === f.id;
                    const expectedId = picnicStep === 0 ? 'watermelon' : 'apples';
                    const isRight = picnicVerified && f.id === expectedId;
                    const isWrongPick = !picnicVerified && !!picnicWrong && selected;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        disabled={picnicVerified}
                        onClick={() => {
                          setPendingPick(f.id);
                          setPendingPickByStep((p) => ({ ...p, [picnicStep]: f.id }));
                          setPicnicWrong('');
                        }}
                        className={`rounded-2xl border-2 p-6 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
                          isRight
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                            : isWrongPick
                            ? 'bg-rose-50 border-rose-400 text-rose-950'
                            : selected
                            ? 'bg-blue-50 border-blue-600 text-blue-950'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="mb-3">
                          <FruitIllustration id={f.id} size={64} />
                        </div>
                        <span className="text-xl font-bold">{f.name}</span>
                        <span className="text-lg font-bold text-blue-700 tabular-nums mt-1 whitespace-nowrap">
                          {f.weightLabel}
                        </span>
                        {showGramsHint && (
                          <span className="text-sm font-medium text-slate-500 mt-1 tabular-nums">
                            = {f.grams.toLocaleString()} g
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* Top: Draggable Fruit Tray */}
                  <div>
                    <div className="text-base font-semibold text-slate-600 mb-2">
                      Drag each fruit card into slots #1 to #4 below (or tap a fruit, then tap a slot)
                    </div>
                    <div
                      onDragOver={(e) => {
                        if (!picnicVerified && dragFruit) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (picnicVerified) return;
                        const droppedId = (e.dataTransfer.getData('text/plain') || dragFruit) as FruitItem['id'] | '';
                        if (!droppedId) return;
                        setSlots((prev) => prev.map((s) => (s === droppedId ? null : s)));
                        setDragFruit(null);
                        setDragOverSlot(null);
                      }}
                      className="grid grid-cols-2 sm:grid-cols-4 gap-3.5"
                    >
                      {FRUITS.map((f) => {
                        const placed = slots.includes(f.id);
                        const picked = pickedFruit === f.id;
                        const dragging = dragFruit === f.id;
                        return (
                          <div
                            key={f.id}
                            draggable={!placed && !picnicVerified}
                            onDragStart={(e) => {
                              if (placed || picnicVerified) return;
                              e.dataTransfer.setData('text/plain', f.id);
                              e.dataTransfer.effectAllowed = 'move';
                              setDragFruit(f.id);
                              setPickedFruit(f.id);
                              setPicnicWrong('');
                            }}
                            onDragEnd={() => {
                              setDragFruit(null);
                              setDragOverSlot(null);
                            }}
                            onClick={() => {
                              if (placed || picnicVerified) return;
                              setPickedFruit(picked ? null : f.id);
                              setPicnicWrong('');
                            }}
                            role="button"
                            tabIndex={placed || picnicVerified ? -1 : 0}
                            onKeyDown={(e) => {
                              if ((e.key === 'Enter' || e.key === ' ') && !placed && !picnicVerified) {
                                e.preventDefault();
                                setPickedFruit(picked ? null : f.id);
                                setPicnicWrong('');
                              }
                            }}
                            className={`rounded-2xl border-2 p-4 flex items-center gap-3 transition-colors select-none ${
                              placed
                                ? 'bg-slate-50 border-slate-200 opacity-40 cursor-default'
                                : dragging
                                ? 'bg-blue-50 border-blue-500 opacity-70 cursor-grabbing'
                                : picked
                                ? 'bg-blue-50 border-blue-600 cursor-grab'
                                : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50 cursor-grab'
                            }`}
                          >
                            <FruitIllustration id={f.id} size={48} />
                            <div className="text-left">
                              <div className="text-lg sm:text-xl font-bold text-slate-900">{f.name}</div>
                              <div className="text-base sm:text-lg font-semibold text-blue-700 tabular-nums">
                                {f.weightLabel}
                              </div>
                              {showGramsHint && (
                                <div className="text-sm text-slate-500 tabular-nums">
                                  {f.grams.toLocaleString()} g
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom: Drop-target Ranked Descending Slots */}
                  <div>
                    <div className="text-base font-semibold text-slate-600 mb-2">
                      Descending Rank (Heaviest #1 → Lightest #4)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      {[0, 1, 2, 3].map((slotIdx) => {
                        const fId = slots[slotIdx];
                        const fruit = FRUITS.find((x) => x.id === fId);
                        const isHovered = dragOverSlot === slotIdx;
                        return (
                          <div
                            key={slotIdx}
                            draggable={Boolean(fruit) && !picnicVerified}
                            onDragStart={(e) => {
                              if (!fruit || picnicVerified) return;
                              e.dataTransfer.setData('text/plain', fruit.id);
                              e.dataTransfer.effectAllowed = 'move';
                              setDragFruit(fruit.id);
                              setPicnicWrong('');
                            }}
                            onDragEnd={() => {
                              setDragFruit(null);
                              setDragOverSlot(null);
                            }}
                            onDragOver={(e) => {
                              if (picnicVerified) return;
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragOverSlot !== slotIdx) setDragOverSlot(slotIdx);
                            }}
                            onDragLeave={() => {
                              if (dragOverSlot === slotIdx) setDragOverSlot(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              if (picnicVerified) return;
                              const droppedId = (e.dataTransfer.getData('text/plain') || dragFruit) as FruitItem['id'] | '';
                              if (droppedId) placeFruitInSlot(droppedId, slotIdx);
                            }}
                            onClick={() => handleSlotTap(slotIdx)}
                            role="button"
                            tabIndex={picnicVerified ? -1 : 0}
                            onKeyDown={(e) => {
                              if ((e.key === 'Enter' || e.key === ' ') && !picnicVerified) {
                                e.preventDefault();
                                handleSlotTap(slotIdx);
                              }
                            }}
                            className={`h-36 rounded-2xl border-2 flex flex-col items-center justify-center p-3 transition-colors select-none ${
                              picnicVerified
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-950 cursor-default'
                                : isHovered
                                ? 'bg-blue-100/70 border-blue-600 text-blue-950 cursor-pointer'
                                : fruit
                                ? 'bg-blue-50/50 border-blue-600 text-slate-900 cursor-grab'
                                : pickedFruit
                                ? 'bg-amber-50 border-dashed border-amber-400 text-amber-800 hover:bg-amber-100/60 cursor-pointer'
                                : 'bg-slate-50 border-dashed border-slate-300 text-slate-500 cursor-pointer'
                            }`}
                          >
                            {fruit ? (
                              <>
                                <FruitIllustration id={fruit.id} size={42} />
                                <span className="text-lg sm:text-xl font-bold mt-1.5">{fruit.name}</span>
                                <span className="text-base font-semibold text-blue-700 tabular-nums">
                                  {showGramsHint ? `${fruit.grams.toLocaleString()} g` : fruit.weightLabel}
                                </span>
                                {!picnicVerified && (
                                  <span className="text-xs text-slate-500 mt-0.5">Drag to swap · Tap to remove</span>
                                )}
                              </>
                            ) : (
                              <>
                                <span className="text-2xl font-bold">#{slotIdx + 1}</span>
                                <span className="text-base font-medium mt-1">
                                  {slotIdx === 0 ? 'Heaviest' : slotIdx === 3 ? 'Lightest' : 'Drop here'}
                                </span>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {picnicWrong && !picnicVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{picnicWrong}</span>
                  </div>
                ) : picnicVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {picnicMeta.ans}.</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {picnicStep < 2
                      ? 'Pick one fruit above, then click Check.'
                      : 'Fill all 4 positions heaviest to lightest, then click Check.'}
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={
                  !picnicVerified &&
                  ((picnicStep < 2 && !pendingPick) || (picnicStep === 2 && slots.some((s) => !s)))
                }
                onClick={handlePicnicAction}
              >
                {picnicVerified
                  ? picnicStep < 2
                    ? 'Next Question'
                    : 'Compare Weights in 3D'
                  : 'Check'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'compare' && (
          <motion.div
            key={`cmp-${cmpIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header */}
            <div className="shrink-0 flex flex-col gap-2">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="Comparison between Different Weights"
                    point={currentPair.isBonus ? undefined : `Q2 (${currentPair.label})`}
                    isBonus={currentPair.isBonus}
                    bonusNumber={currentPair.isBonus ? cmpIdx - 5 : undefined}
                    detail="Compare < = >"
                  />
                }
                slides={allSlides}
                activeIndex={4 + cmpIdx}
                onSelectSlide={jumpToSlide}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => setShowGramsCompare((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors ${
                        showGramsCompare
                          ? 'bg-blue-50 border-blue-300 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Scale size={15} />
                      <span>{showGramsCompare ? 'Hide Grams' : 'Show Grams'}</span>
                    </button>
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
                      onClick={resetCurrentCompareStep}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Compare the weights and fill in &lt;, =, or &gt;: <span className="text-amber-700">{currentPair.leftText}</span> and{' '}
                <span className="text-blue-700">{currentPair.rightText}</span>
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-base" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: Convert both sides to grams (1 kg = 1,000 g) before comparing.
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentPair.leftText} {currentPair.answer} {currentPair.rightText}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center 3D Stage */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <Balance3D
                  mode="compare"
                  comparePair={{
                    leftText: currentPair.leftText,
                    rightText: currentPair.rightText,
                    leftG: currentPair.leftG,
                    rightG: currentPair.rightG,
                    revealed: cmpVerified || showGramsCompare,
                    status: cmpVerified
                      ? 'correct'
                      : cmpWrong
                      ? 'wrong'
                      : pendingSign
                      ? 'pending'
                      : 'idle',
                  }}
                />
              </div>

              <div className="w-full lg:w-[400px] shrink-0 flex flex-col gap-5" data-no-tap="true">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-200">
                  <div className="text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {currentPair.leftText}
                  </div>
                  <div
                    className={`w-14 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-bold ${
                      cmpVerified
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : pendingSign
                        ? 'bg-blue-50 border-blue-600 text-blue-800'
                        : 'bg-slate-50 border-slate-300 text-slate-400'
                    }`}
                  >
                    {pendingSign || '?'}
                  </div>
                  <div className="text-xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {currentPair.rightText}
                  </div>
                </div>

                {showGramsCompare && (
                  <div className="text-base font-semibold text-blue-800 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2 text-center tabular-nums">
                    In grams: {currentPair.leftG.toLocaleString()} g vs {currentPair.rightG.toLocaleString()} g
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3">
                  {(['<', '=', '>'] as const).map((sign) => {
                    const selected = pendingSign === sign;
                    const verifiedRight = cmpVerified && sign === currentPair.answer;
                    const wrongPick = !cmpVerified && !!cmpWrong && selected;
                    return (
                      <button
                        key={sign}
                        type="button"
                        disabled={cmpVerified}
                        onClick={() => {
                          setPendingSign(sign);
                          setSignByIdx((p) => ({ ...p, [cmpIdx]: sign }));
                          setCmpWrong('');
                        }}
                        className={`h-16 rounded-2xl border-2 text-3xl font-bold transition-colors cursor-pointer ${
                          verifiedRight
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                            : wrongPick
                            ? 'bg-rose-50 border-rose-400 text-rose-800'
                            : selected
                            ? 'bg-blue-50 border-blue-600 text-blue-950'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                        }`}
                      >
                        {sign}
                      </button>
                    );
                  })}
                </div>

                <div className="text-base text-slate-500 flex items-center justify-between pt-1">
                  <span>&lt; less than</span>
                  <span>= equal</span>
                  <span>&gt; greater than</span>
                </div>
              </div>
            </div>

            {/* Bottom Dock */}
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
                    <span>{currentPair.explain}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Pick &lt;, =, or &gt;, then click Check.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={!cmpVerified && !pendingSign} onClick={handleCompareAction}>
                {cmpVerified
                  ? cmpIdx < COMPARE_PAIRS.length - 1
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
              Comparison <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              You sorted Harpreet&apos;s picnic basket and balanced every kilogram-and-gram pair.
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-3 divide-x divide-y divide-slate-200 mb-7 overflow-hidden text-left">
              {COMPARE_PAIRS.slice(0, 6).map((p) => (
                <div key={p.id} className="p-4">
                  <span className="text-sm font-medium text-slate-500">Pair ({p.label})</span>
                  <div className="text-base font-bold text-emerald-700 tabular-nums mt-1 whitespace-nowrap">
                    {p.leftText} {p.answer} {p.rightText}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage6();
                  setIntroVisited(true);
                  setStage('picnic');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Tiny Weights (Milligrams)
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
