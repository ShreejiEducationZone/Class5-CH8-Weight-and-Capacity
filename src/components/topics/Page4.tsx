import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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
import { DigitalScales3D } from '../3d/DigitalScales3D';

type Page4Stage = 'intro' | 'shrenu' | 'debate' | 'drills' | 'complete';

interface BakeryOrder {
  id: string;
  label: string;
  targetKg: number;
  targetG: number;
}

const SHRENU_ORDERS: BakeryOrder[] = [
  { id: 'cake1', label: '3 kg 500 g flour', targetKg: 3, targetG: 500 },
  { id: 'cake2', label: '2 kg 250 g flour', targetKg: 2, targetG: 250 },
];

interface ZeroTrapChallenge {
  id: string;
  kg: number;
  g: number;
  answer: number;
  hint: string;
}

const ZERO_TRAPS: ZeroTrapChallenge[] = [
  { id: 'z1', kg: 4, g: 5, answer: 4005, hint: '5 g only fills the Ones place — use 0 in Hundreds and Tens.' },
  { id: 'z2', kg: 7, g: 80, answer: 7080, hint: '80 g fills Tens and Ones, leaving 0 as placeholder in Hundreds.' },
  { id: 'z3', kg: 6, g: 600, answer: 6600, hint: '600 g has 3 digits (Hundreds, Tens, Ones), so no extra 0 is needed before it.' },
  { id: 'z4', kg: 2, g: 9, answer: 2009, hint: 'Single-digit 9 g sits in Ones and needs two zeros before it.' },
  { id: 'z5', kg: 9, g: 40, answer: 9040, hint: '40 g fills Tens and Ones, with 0 in the Hundreds place.' },
  { id: 'z6', kg: 3, g: 305, answer: 3305, hint: 'Put kg in Thousands, then fill 3 Hundreds, 0 Tens, and 5 Ones.' },
];

// Correct explanation placed at index 1 (never index 0)
const WHY_OPTIONS = [
  {
    id: 'wrong-concat',
    text: 'Write 5 and 50 together with a zero at the end to get 5,500 g.',
    isCorrect: false,
  },
  {
    id: 'correct',
    text: '5 kg is 5,000 g. Adding 50 g puts 0 in the Hundreds place, giving 5,050 g.',
    isCorrect: true,
  },
  {
    id: 'wrong-500',
    text: '50 g equals 500 g, so 5 kg 50 g makes 5,500 g.',
    isCorrect: false,
  },
];

export const Page4: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page4Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: Shrenu's 3D Bakery Scale
  const [orderIdx, setOrderIdx] = useState<number>(0);
  const [scaleGramsByOrder, setScaleGramsByOrder] = useState<Record<number, number>>({});
  const [orderDone, setOrderDone] = useState<Record<number, boolean>>({});
  const [shrenuWrong, setShrenuWrong] = useState<string>('');

  // Stage 2: Shamim vs Rehan Debate + Interactive "Why?"
  const [pendingVote, setPendingVote] = useState<'rehan' | 'shamim' | null>(null);
  const [voteVerified, setVoteVerified] = useState<boolean>(false);
  const [voteWrong, setVoteWrong] = useState<string>('');
  const [pendingWhyId, setPendingWhyId] = useState<string | null>(null);
  const [whySolved, setWhySolved] = useState<boolean>(false);
  const [whyWrong, setWhyWrong] = useState<string>('');

  // Stage 3: 4-Wheel Place-Value Tumbler Builder (strict 1-by-1)
  const [drillIdx, setDrillIdx] = useState<number>(0);
  const [drillDone, setDrillDone] = useState<Record<number, boolean>>({});
  const [digits, setDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [digitsByDrill, setDigitsByDrill] = useState<Record<number, [number, number, number, number]>>({});
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [drillVerified, setDrillVerified] = useState<boolean>(false);
  const [drillWrong, setDrillWrong] = useState<string>('');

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

  const currentOrder = SHRENU_ORDERS[orderIdx];
  const orderTargetTotal = currentOrder.targetKg * 1000 + currentOrder.targetG;
  const scaleGrams = scaleGramsByOrder[orderIdx] ?? 0;
  const currentDrill = ZERO_TRAPS[drillIdx];
  const builtValue = digits[0] * 1000 + digits[1] * 100 + digits[2] * 10 + digits[3];

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: "Intro: Shrenu's Cakes & Shamim vs Rehan",
      isDone: introVisited,
    },
    ...SHRENU_ORDERS.map((o, idx) => ({
      key: o.id,
      label: idx + 2,
      title: `Shrenu's Cake ${idx + 1}: ${o.label}`,
      isDone: Boolean(orderDone[idx]),
    })),
    {
      key: 'debate',
      label: SHRENU_ORDERS.length + 2,
      title: 'Shamim vs Rehan (5 kg 50 g)',
      isDone: voteVerified && whySolved,
    },
    ...ZERO_TRAPS.map((z, idx) => ({
      key: z.id,
      label: SHRENU_ORDERS.length + 3 + idx,
      title: `Bonus ${idx + 1}: ${z.kg} kg ${z.g} g`,
      isBonus: true,
      isDone: Boolean(drillDone[idx]),
    })),
  ];

  const resetAllPage4 = () => {
    setOrderIdx(0);
    setScaleGramsByOrder({});
    setOrderDone({});
    setShrenuWrong('');
    setPendingVote(null);
    setVoteVerified(false);
    setVoteWrong('');
    setPendingWhyId(null);
    setWhySolved(false);
    setWhyWrong('');
    setDrillIdx(0);
    setDrillDone({});
    setDigitsByDrill({});
    setDigits([0, 0, 0, 0]);
    setActiveSlot(0);
    setDrillVerified(false);
    setDrillWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentOrder = () => {
    setScaleGramsByOrder((prev) => ({ ...prev, [orderIdx]: 0 }));
    setShrenuWrong('');
    setOrderDone((prev) => {
      if (!prev[orderIdx]) return prev;
      const next = { ...prev };
      delete next[orderIdx];
      return next;
    });
  };

  const resetCurrentDebate = () => {
    setPendingVote(null);
    setVoteVerified(false);
    setVoteWrong('');
    setPendingWhyId(null);
    setWhySolved(false);
    setWhyWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentDrill = () => {
    setDigits([0, 0, 0, 0]);
    setDigitsByDrill((prev) => {
      const next = { ...prev };
      delete next[drillIdx];
      return next;
    });
    setActiveSlot(0);
    setDrillVerified(false);
    setDrillWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setDrillDone((prev) => {
      if (!prev[drillIdx]) return prev;
      const next = { ...prev };
      delete next[drillIdx];
      return next;
    });
  };

  const jumpToSlide = (slideIdx: number) => {
    setShowClue(false);
    setShowAnswer(false);
    setShrenuWrong('');
    setVoteWrong('');
    setWhyWrong('');
    setDrillWrong('');

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }

    setIntroVisited(true);

    if (slideIdx <= SHRENU_ORDERS.length) {
      setOrderIdx(slideIdx - 1);
      setStage('shrenu');
      return;
    }

    if (slideIdx === SHRENU_ORDERS.length + 1) {
      setStage('debate');
      return;
    }

    const nextDrillIdx = Math.min(ZERO_TRAPS.length - 1, slideIdx - SHRENU_ORDERS.length - 2);
    const targetDrill = ZERO_TRAPS[nextDrillIdx];
    const done = Boolean(drillDone[nextDrillIdx]);
    setDrillIdx(nextDrillIdx);
    setDrillVerified(done);
    setActiveSlot(0);
    if (done) {
      const ans = targetDrill.answer;
      setDigits([
        Math.floor(ans / 1000),
        Math.floor((ans % 1000) / 100),
        Math.floor((ans % 100) / 10),
        ans % 10,
      ]);
    } else {
      setDigits(digitsByDrill[nextDrillIdx] ?? [0, 0, 0, 0]);
    }
    setStage('drills');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'shrenu') {
      setScaleGramsByOrder((p) => ({ ...p, [orderIdx]: orderTargetTotal }));
      setOrderDone((p) => ({ ...p, [orderIdx]: true }));
      setShrenuWrong('');
    } else if (stage === 'debate') {
      setPendingVote('shamim');
      setVoteVerified(true);
      setPendingWhyId('correct');
      setWhySolved(true);
      setVoteWrong('');
      setWhyWrong('');
    } else if (stage === 'drills') {
      const ans = currentDrill.answer;
      const ansDigits: [number, number, number, number] = [
        Math.floor(ans / 1000),
        Math.floor((ans % 1000) / 100),
        Math.floor((ans % 100) / 10),
        ans % 10,
      ];
      setDigits(ansDigits);
      setDigitsByDrill((p) => ({ ...p, [drillIdx]: ansDigits }));
      setDrillVerified(true);
      setDrillDone((p) => ({ ...p, [drillIdx]: true }));
      setDrillWrong('');
    }
  }, [revealAnswers, stage, orderIdx, orderTargetTotal, currentDrill, drillIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-4');
  }, [stage, markCompleted]);

  const addFlourToScale = (grams: number) => {
    if (orderDone[orderIdx]) return;
    const next = scaleGrams + grams;
    if (next > orderTargetTotal) {
      setShrenuWrong(
        `Too much flour! That goes past ${currentOrder.label}. Empty the bowl or use smaller scoops.`
      );
      return;
    }
    setShrenuWrong('');
    setScaleGramsByOrder((p) => ({ ...p, [orderIdx]: next }));
    if (next === orderTargetTotal) {
      setOrderDone((p) => ({ ...p, [orderIdx]: true }));
      wonAtRef.current = Date.now();
    }
  };

  const adjustWheel = (slot: number, delta: number) => {
    if (drillVerified) return;
    setDrillWrong('');
    setActiveSlot(slot);
    setDigits((prev) => {
      const next: [number, number, number, number] = [...prev];
      next[slot] = (next[slot] + delta + 10) % 10;
      setDigitsByDrill((m) => ({ ...m, [drillIdx]: next }));
      return next;
    });
  };

  const handleCheckDrill = useCallback(() => {
    if (drillVerified) {
      if (drillIdx < ZERO_TRAPS.length - 1) {
        const nextIdx = drillIdx + 1;
        const targetDrill = ZERO_TRAPS[nextIdx];
        const done = Boolean(drillDone[nextIdx]);
        setDrillIdx(nextIdx);
        setDrillVerified(done);
        setActiveSlot(0);
        setDrillWrong('');
        setShowClue(false);
        setShowAnswer(false);
        if (done) {
          const ans = targetDrill.answer;
          setDigits([
            Math.floor(ans / 1000),
            Math.floor((ans % 1000) / 100),
            Math.floor((ans % 100) / 10),
            ans % 10,
          ]);
        } else {
          setDigits(digitsByDrill[nextIdx] ?? [0, 0, 0, 0]);
        }
      } else {
        setStage('complete');
      }
      return;
    }
    if (builtValue === currentDrill.answer) {
      setDrillWrong('');
      setDrillVerified(true);
      setDrillDone((p) => ({ ...p, [drillIdx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setDrillWrong(
        `Your wheels read ${builtValue.toLocaleString()} g. Put kg in Thousands, then fill Hundreds, Tens, and Ones for grams.`
      );
    }
  }, [drillVerified, drillIdx, drillDone, digitsByDrill, builtValue, currentDrill]);

  useEffect(() => {
    if (stage !== 'drills' || drillVerified) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        const d = Number(e.key);
        setDrillWrong('');
        setDigits((prev) => {
          const next: [number, number, number, number] = [...prev];
          next[activeSlot] = d;
          setDigitsByDrill((m) => ({ ...m, [drillIdx]: next }));
          return next;
        });
        setActiveSlot((s) => (s < 3 ? s + 1 : s));
      } else if (e.key === 'ArrowLeft') {
        setActiveSlot((s) => Math.max(0, s - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveSlot((s) => Math.min(3, s + 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleCheckDrill();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, drillVerified, activeSlot, drillIdx, handleCheckDrill]);

  const handleDebateAction = () => {
    if (!voteVerified) {
      if (!pendingVote) return;
      if (pendingVote === 'shamim') {
        setVoteWrong('');
        setVoteVerified(true);
      } else {
        setVoteWrong(
          'Look closely at Rehan’s 3D scale: it puts a bulky 500 g bag on top instead of a tiny 50 g packet!'
        );
      }
      return;
    }

    if (!whySolved) {
      if (!pendingWhyId) return;
      const opt = WHY_OPTIONS.find((o) => o.id === pendingWhyId);
      if (opt?.isCorrect) {
        setWhyWrong('');
        setWhySolved(true);
        wonAtRef.current = Date.now();
      } else {
        setWhyWrong(
          '50 g only has Tens and Ones digits, so the Hundreds place needs a zero placeholder.'
        );
      }
      return;
    }

    jumpToSlide(SHRENU_ORDERS.length + 2);
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'shrenu' && orderDone[orderIdx]) {
        if (Date.now() - wonAtRef.current < 800) return;
        jumpToSlide(orderIdx + 2);
      } else if (stage === 'debate' && voteVerified && whySolved) {
        if (Date.now() - wonAtRef.current < 800) return;
        jumpToSlide(SHRENU_ORDERS.length + 2);
      } else if (stage === 'drills' && drillVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleCheckDrill();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(allSlides.length - 1);
      else if (stage === 'drills') {
        if (drillIdx > 0) jumpToSlide(SHRENU_ORDERS.length + 1 + drillIdx);
        else jumpToSlide(SHRENU_ORDERS.length + 1);
      } else if (stage === 'debate') jumpToSlide(SHRENU_ORDERS.length);
      else if (stage === 'shrenu') jumpToSlide(orderIdx);
      else if (stage === 'intro') prevTopic();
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
                    section="Let Us Find"
                    point="Intro"
                    detail="Shrenu & Zero-Traps"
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
                      resetAllPage4();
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
                  Shrenu&apos;s Cakes &amp; <span className="text-blue-600">Shamim vs Rehan</span>
                </>
              }
              description={
                <>
                  Weigh flour in a 3D kitchen bowl and discover why{' '}
                  <strong className="whitespace-nowrap text-slate-900">5 kg 50 g</strong> equals{' '}
                  <strong className="whitespace-nowrap text-slate-900">5,050 g</strong> instead of{' '}
                  <strong className="whitespace-nowrap text-slate-900">5,500 g</strong>.
                </>
              }
              ctaLabel="Visit Shrenu's Bakery"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'shrenu' && (
          <motion.div
            key="shrenu"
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
                    section="Let Us Find"
                    point={`Shrenu's Cake ${orderIdx + 1}`}
                    detail={currentOrder.label}
                  />
                }
                slides={allSlides}
                activeIndex={1 + orderIdx}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={resetCurrentOrder}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer shrink-0"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Shrenu needs <span className="text-blue-600 whitespace-nowrap">{currentOrder.label}</span> to bake a cake. Weigh it in the bowl:
              </h2>
            </div>

            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <DigitalScales3D
                  mode="bakery"
                  bakeryGrams={scaleGrams}
                  bakeryTarget={orderTargetTotal}
                />
              </div>

              <div className="w-full lg:w-[400px] shrink-0 flex flex-col gap-5" data-no-tap="true">
                <div className="pb-4 border-b border-slate-200 flex items-baseline justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-500">Order target</div>
                    <div className="text-2xl font-bold text-slate-900 mt-0.5">{currentOrder.label}</div>
                  </div>
                  <div
                    className={`text-3xl font-bold tabular-nums ${
                      orderDone[orderIdx] ? 'text-emerald-700' : 'text-blue-700'
                    }`}
                  >
                    {scaleGrams.toLocaleString()} g
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { grams: 1000, title: '+ 1 kg Sack', sub: '+1,000 g' },
                    { grams: 500, title: '+ 500 g Bowl', sub: 'Half kg' },
                    { grams: 250, title: '+ 250 g Cup', sub: 'Quarter kg' },
                    { grams: 50, title: '+ 50 g Spoon', sub: 'Small scoop' },
                  ].map((item) => (
                    <button
                      key={item.grams}
                      type="button"
                      onClick={() => addFlourToScale(item.grams)}
                      disabled={!!orderDone[orderIdx]}
                      className="py-3.5 px-4 rounded-xl border border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/40 text-left transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <div className="text-base font-bold text-slate-900">{item.title}</div>
                      <div className="text-sm font-medium text-slate-500 mt-0.5">{item.sub}</div>
                    </button>
                  ))}
                </div>

                {orderDone[orderIdx] && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-emerald-900 text-base font-semibold flex items-center gap-2.5">
                    <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                    <span>
                      {currentOrder.targetKg} kg {currentOrder.targetG} g = {orderTargetTotal.toLocaleString()} g!
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {shrenuWrong ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{shrenuWrong}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {orderDone[orderIdx]
                      ? 'Exact flour weight reached!'
                      : `Tap sacks and scoops to reach ${currentOrder.label}.`}
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!orderDone[orderIdx]}
                onClick={() => jumpToSlide(orderIdx + 2)}
              >
                {orderIdx < SHRENU_ORDERS.length - 1 ? 'Next Cake (2 kg 250 g)' : 'Shamim vs Rehan'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'debate' && (
          <motion.div
            key="debate"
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
                    section="Let Us Find"
                    point="Q1 · Shamim vs Rehan"
                    detail="5 kg 50 g Sugar"
                  />
                }
                slides={allSlides}
                activeIndex={SHRENU_ORDERS.length + 1}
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
                      onClick={resetCurrentDebate}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Shamim and Rehan read <span className="text-blue-600 whitespace-nowrap">5 kg 50 g</span> of sugar differently. Who is right?
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: 50 g is much smaller than 500 g. Keep 3 places for grams: 050!
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>Shamim (5,050 g)</strong> — 5,000 g + 50 g = 5,050 g.
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <DigitalScales3D
                  mode="compare"
                  compareFocus={pendingVote}
                />
              </div>

              <div className="w-full lg:w-[440px] shrink-0 flex flex-col gap-4" data-no-tap="true">
                {/* Step 1: Pick Rehan (index 0) or Shamim (index 1 - correct!) */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'rehan' as const, name: 'Rehan says:', val: '5,500 g' },
                    { id: 'shamim' as const, name: 'Shamim says:', val: '5,050 g' },
                  ].map((person) => {
                    const selected = pendingVote === person.id;
                    const verifiedRight = voteVerified && person.id === 'shamim';
                    const wrongPick = !voteVerified && !!voteWrong && selected;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        disabled={voteVerified}
                        onClick={() => {
                          setPendingVote(person.id);
                          setVoteWrong('');
                        }}
                        className={`rounded-xl border-2 p-4 text-left transition-colors cursor-pointer flex items-center justify-between ${
                          verifiedRight
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                            : wrongPick
                            ? 'bg-rose-50 border-rose-400 text-rose-950'
                            : selected
                            ? 'bg-blue-50 border-blue-600 text-blue-950'
                            : 'bg-white border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        <div>
                          <div className="text-base font-medium text-slate-600">{person.name}</div>
                          <div className="text-2xl sm:text-3xl font-bold tabular-nums mt-0.5">
                            {person.val}
                          </div>
                        </div>
                        {verifiedRight && <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />}
                        {wrongPick && <XCircle size={22} className="text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Step 2: Explain Why */}
                {voteVerified && !whySolved && (
                  <div className="pt-3 border-t border-slate-200 flex flex-col gap-2.5">
                    <div className="text-base font-bold text-slate-900">
                      Yes! Shamim is right. Now select why 5 kg 50 g = 5,050 g:
                    </div>
                    {WHY_OPTIONS.map((opt) => {
                      const selected = pendingWhyId === opt.id;
                      const wrongPick = !!whyWrong && selected;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setPendingWhyId(opt.id);
                            setWhyWrong('');
                          }}
                          className={`text-left px-4 py-3 rounded-xl border-2 text-sm sm:text-base font-medium transition-colors cursor-pointer ${
                            wrongPick
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : selected
                              ? 'bg-blue-50 border-blue-600 text-blue-950'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300'
                          }`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                )}

                {voteVerified && whySolved && (
                  <div className="pt-3 border-t border-slate-200 flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-emerald-700 font-bold text-base">
                      <CheckCircle2 size={20} className="shrink-0" />
                      <span>Always keep 3 digits for grams: 50 g → 050</span>
                    </div>
                    <div className="grid grid-cols-4 divide-x divide-slate-200 border border-slate-200 rounded-xl overflow-hidden text-center">
                      {[
                        { place: '1,000s', val: '5', sub: 'kg' },
                        { place: '100s', val: '0', sub: 'no 100 g' },
                        { place: '10s', val: '5', sub: '50 g' },
                        { place: '1s', val: '0', sub: 'ones' },
                      ].map((c) => (
                        <div key={c.place} className="p-2.5 bg-slate-50">
                          <div className="text-sm font-medium text-slate-500">{c.place}</div>
                          <div className="text-2xl font-bold text-slate-900 tabular-nums">{c.val}</div>
                          <div className="text-sm text-slate-500">{c.sub}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {(voteWrong && !voteVerified) || (whyWrong && !whySolved) ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{!voteVerified ? voteWrong : whyWrong}</span>
                  </div>
                ) : whySolved ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Zero-place rule unlocked! Practice beating zero-traps next.</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {!voteVerified
                      ? 'Pick Rehan or Shamim above, then click Check.'
                      : 'Select the best explanation, then click Check.'}
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={(!voteVerified && !pendingVote) || (voteVerified && !whySolved && !pendingWhyId)}
                onClick={handleDebateAction}
              >
                {whySolved ? 'Practice Zero-Traps' : 'Check'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'drills' && (
          <motion.div
            key="drills"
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
                    section="Let Us Find"
                    isBonus
                    bonusNumber={drillIdx + 1}
                    detail="Place-Value Tumbler"
                  />
                }
                slides={allSlides}
                activeIndex={SHRENU_ORDERS.length + 2 + drillIdx}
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

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Dial the digits for <span className="text-blue-600 whitespace-nowrap">{currentDrill.kg} kg {currentDrill.g} g</span> in grams
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {currentDrill.hint}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentDrill.answer.toLocaleString()} g</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center Tumbler Wheel Stage */}
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-6 py-4" data-no-tap="true">
              <div className="text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
                {currentDrill.kg} kg {currentDrill.g} g ={' '}
                <span className={drillVerified ? 'text-emerald-700' : 'text-blue-700'}>
                  {builtValue.toLocaleString()} g
                </span>
              </div>

              <div className="flex items-end justify-center gap-3 sm:gap-5">
                {[
                  { label: 'Thousands', unit: '1,000 g', barColor: 'bg-blue-500' },
                  { label: 'Hundreds', unit: '100 g', barColor: 'bg-sky-500' },
                  { label: 'Tens', unit: '10 g', barColor: 'bg-amber-500' },
                  { label: 'Ones', unit: '1 g', barColor: 'bg-slate-500' },
                ].map((meta, idx) => {
                  const val = digits[idx];
                  const isFocused = activeSlot === idx && !drillVerified;
                  return (
                    <React.Fragment key={meta.label}>
                      <div className="flex flex-col items-center gap-2">
                        {/* Proportional visual block stack */}
                        <div className="h-20 w-24 sm:w-28 flex flex-col justify-end items-center gap-0.5">
                          {Array.from({ length: val }).map((_, b) => (
                            <div
                              key={b}
                              className={`w-14 h-1.5 rounded-full ${
                                drillVerified ? 'bg-emerald-500' : meta.barColor
                              }`}
                            />
                          ))}
                        </div>

                        {/* Tumbler Wheel */}
                        <div
                          onClick={() => !drillVerified && setActiveSlot(idx)}
                          className={`w-28 sm:w-32 rounded-2xl border-2 p-2.5 flex flex-col items-center transition-colors cursor-pointer ${
                            drillVerified
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                              : isFocused
                              ? 'bg-blue-50/60 border-blue-600 text-slate-900'
                              : 'bg-white border-slate-200 text-slate-900'
                          }`}
                        >
                          <button
                            type="button"
                            disabled={drillVerified}
                            onClick={(e) => {
                              e.stopPropagation();
                              adjustWheel(idx, 1);
                            }}
                            aria-label={`Increase ${meta.label}`}
                            className="w-full py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 flex justify-center cursor-pointer disabled:opacity-40"
                          >
                            <ChevronUp size={22} />
                          </button>
                          <div className="text-4xl sm:text-5xl font-bold tabular-nums my-1">
                            {val}
                          </div>
                          <button
                            type="button"
                            disabled={drillVerified}
                            onClick={(e) => {
                              e.stopPropagation();
                              adjustWheel(idx, -1);
                            }}
                            aria-label={`Decrease ${meta.label}`}
                            className="w-full py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 flex justify-center cursor-pointer disabled:opacity-40"
                          >
                            <ChevronDown size={22} />
                          </button>
                        </div>

                        <div className="text-center">
                          <div className="text-base font-semibold text-slate-800">{meta.label}</div>
                          <div className="text-sm text-slate-500">{meta.unit}</div>
                        </div>
                      </div>

                      {idx === 0 && (
                        <span className="text-4xl font-bold text-slate-400 pb-16">,</span>
                      )}
                    </React.Fragment>
                  );
                })}
                <span className="text-3xl font-bold text-slate-700 pb-16 ml-1">g</span>
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {drillWrong && !drillVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{drillWrong}</span>
                  </div>
                ) : drillVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>
                      Spot on! {currentDrill.kg} kg {currentDrill.g} g = {currentDrill.answer.toLocaleString()} g.
                    </span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Adjust the 4 place-value wheels above, then click Check.
                  </span>
                )}
              </div>

              <ActionButton size="md" onClick={handleCheckDrill}>
                {drillVerified
                  ? drillIdx < ZERO_TRAPS.length - 1
                    ? 'Next Problem'
                    : 'Finish Lesson'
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
              Zero-Trap <span className="text-emerald-600">Mastered!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              You weighed Shrenu&apos;s flour, proved Shamim right (<strong className="whitespace-nowrap">5,050 g</strong>), and placed every zero cleanly.
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-200 mb-7 overflow-hidden">
              {[
                { q: '3 kg 500 g', a: '3,500 g' },
                { q: '2 kg 250 g', a: '2,250 g' },
                { q: '5 kg 50 g', a: '5,050 g' },
                { q: '4 kg 5 g', a: '4,005 g' },
              ].map((item) => (
                <div key={item.q} className="p-4">
                  <div className="text-sm font-medium text-slate-500 tabular-nums">{item.q}</div>
                  <div className="text-lg font-bold text-emerald-700 mt-1 tabular-nums">{item.a}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage4();
                  setIntroVisited(true);
                  setStage('shrenu');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: kg ↔ g Conversions (a–f)
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
