import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Droplet,
  Eye,
  Leaf,
  Lightbulb,
  Package,
  RotateCcw,
  ShoppingBag,
  Sparkles,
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
import { GroceryCounterVisual } from '../ui/Page13Visuals';

type Page13Stage = 'intro' | 'play' | 'complete';

interface GroceryRow {
  id: string;
  item: string;
  weightText: string;
  wholeKg: number;
  extraG: number;
  ratePerKg: number;
  totalCost: number;
  wholeCost: number;
  fracCost: number;
  options: number[];
  clue: string;
  fracNote: string;
}

const GROCERY_ROWS: GroceryRow[] = [
  {
    id: 'rice',
    item: 'Rice',
    weightText: '12 kg 500 g',
    wholeKg: 12,
    extraG: 500,
    ratePerKg: 60,
    wholeCost: 720,
    fracCost: 30,
    totalCost: 750,
    options: [720, 750, 780, 730],
    clue: 'Split into 12 × ₹60 plus the cost of 500 g (½ of 1 kg).',
    fracNote: '500 g = ½ kg → ½ of ₹60 = ₹30. Total: ₹720 + ₹30 = ₹750.',
  },
  {
    id: 'flour',
    item: 'Flour',
    weightText: '7 kg 250 g',
    wholeKg: 7,
    extraG: 250,
    ratePerKg: 40,
    wholeCost: 280,
    fracCost: 10,
    totalCost: 290,
    options: [280, 290, 300, 320],
    clue: 'Split into 7 × ₹40 plus the cost of 250 g (¼ of 1 kg).',
    fracNote: '250 g = ¼ kg → ¼ of ₹40 = ₹10. Total: ₹280 + ₹10 = ₹290.',
  },
  {
    id: 'sugar',
    item: 'Sugar',
    weightText: '5 kg',
    wholeKg: 5,
    extraG: 0,
    ratePerKg: 45,
    wholeCost: 225,
    fracCost: 0,
    totalCost: 225,
    options: [205, 215, 225, 245],
    clue: 'Multiply 5 kg × ₹45 by splitting into (5 × 40) + (5 × 5).',
    fracNote: '5 × ₹45 = (5 × 40) + (5 × 5) = ₹200 + ₹25 = ₹225.',
  },
  {
    id: 'chana',
    item: 'Chana dal',
    weightText: '3 kg 600 g',
    wholeKg: 3,
    extraG: 600,
    ratePerKg: 70,
    wholeCost: 210,
    fracCost: 42,
    totalCost: 252,
    options: [210, 242, 252, 260],
    clue: 'Find 3 × ₹70, then find 100 g (1/10 of ₹70) and multiply by 6 for 600 g.',
    fracNote: '100 g = 1/10 of ₹70 = ₹7. So 600 g = 6 × ₹7 = ₹42. Total: ₹210 + ₹42 = ₹252.',
  },
  {
    id: 'besan',
    item: 'Besan',
    weightText: '4 kg',
    wholeKg: 4,
    extraG: 0,
    ratePerKg: 60,
    wholeCost: 240,
    fracCost: 0,
    totalCost: 240,
    options: [180, 220, 240, 260],
    clue: 'Multiply 4 kg × ₹60 (think 4 × 6 tens).',
    fracNote: '4 × ₹60 = ₹240.',
  },
  {
    id: 'jaggery',
    item: 'Jaggery',
    weightText: '1 kg 400 g',
    wholeKg: 1,
    extraG: 400,
    ratePerKg: 50,
    wholeCost: 50,
    fracCost: 20,
    totalCost: 70,
    options: [50, 60, 70, 90],
    clue: 'Start with 1 × ₹50, then find 100 g (1/10 of ₹50) and multiply by 4 for 400 g.',
    fracNote: '100 g = 1/10 of ₹50 = ₹5. So 400 g = 4 × ₹5 = ₹20. Total: ₹50 + ₹20 = ₹70.',
  },
];

const GroceryIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'rice':
      return <ShoppingBag size={18} className="text-blue-600 shrink-0" />;
    case 'flour':
      return <Wheat size={18} className="text-amber-600 shrink-0" />;
    case 'sugar':
      return <Sparkles size={18} className="text-slate-600 shrink-0" />;
    case 'chana':
      return <Leaf size={18} className="text-emerald-600 shrink-0" />;
    case 'besan':
      return <Package size={18} className="text-amber-700 shrink-0" />;
    default:
      return <Droplet size={18} className="text-orange-600 shrink-0" />;
  }
};

export const Page13: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page13Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [rowIdx, setRowIdx] = useState<number>(0);
  const [rowDone, setRowDone] = useState<Record<number, boolean>>({});
  const [selectedCostByRow, setSelectedCostByRow] = useState<Record<number, number | null>>({});
  const [wrongMsg, setWrongMsg] = useState<string>('');
  const [splitWholeByRow, setSplitWholeByRow] = useState<Record<number, boolean>>({});
  const [splitExtraByRow, setSplitExtraByRow] = useState<Record<number, boolean>>({});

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

  const current = GROCERY_ROWS[rowIdx];
  const verified = Boolean(rowDone[rowIdx]);
  const selectedCost = selectedCostByRow[rowIdx] ?? null;
  const splitWhole = Boolean(splitWholeByRow[rowIdx]);
  const splitExtra = Boolean(splitExtraByRow[rowIdx]);
  const anySplitOpen = splitWhole || splitExtra;

  const openItem = useCallback(
    (idx: number) => {
      setRowIdx(idx);
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(revealAnswers);
    },
    [revealAnswers]
  );

  const resetCurrentItem = useCallback(() => {
    setRowDone((p) => {
      const next = { ...p };
      delete next[rowIdx];
      return next;
    });
    setSelectedCostByRow((p) => ({ ...p, [rowIdx]: null }));
    setSplitWholeByRow((p) => ({ ...p, [rowIdx]: false }));
    setSplitExtraByRow((p) => ({ ...p, [rowIdx]: false }));
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, [rowIdx]);

  const resetAllPage13 = useCallback(() => {
    setRowIdx(0);
    setRowDone({});
    setSelectedCostByRow({});
    setSplitWholeByRow({});
    setSplitExtraByRow({});
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  }, []);

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...GROCERY_ROWS.map((r, idx) => ({
      key: r.id,
      label: 2 + idx,
      title: `Let Us Do · Q1 · ${r.item}`,
      isDone: Boolean(rowDone[idx]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    openItem(slideIdx - 1);
    setStage('play');
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setShowAnswer(true);
      setSelectedCostByRow((p) => ({ ...p, [rowIdx]: current.totalCost }));
      setSplitWholeByRow((p) => ({ ...p, [rowIdx]: true }));
      setSplitExtraByRow((p) => ({ ...p, [rowIdx]: true }));
      setRowDone((p) => ({ ...p, [rowIdx]: true }));
      setWrongMsg('');
    }
  }, [revealAnswers, stage, current, rowIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-13');
  }, [stage, markCompleted]);

  const handleSelectOption = (val: number) => {
    if (verified) return;
    setSelectedCostByRow((p) => ({ ...p, [rowIdx]: val }));
    if (val === current.totalCost) {
      setWrongMsg('');
      setSplitWholeByRow((p) => ({ ...p, [rowIdx]: true }));
      setSplitExtraByRow((p) => ({ ...p, [rowIdx]: true }));
      setRowDone((p) => ({ ...p, [rowIdx]: true }));
      wonAtRef.current = Date.now();
    } else if (val === current.wholeCost && current.fracCost > 0) {
      setSplitWholeByRow((p) => ({ ...p, [rowIdx]: true }));
      setWrongMsg(
        `₹${val} is only for ${current.wholeKg} kg. Don’t forget to add the cost of the extra ${current.extraG} g!`
      );
    } else {
      setWrongMsg(`Not ₹${val}. ${current.clue}`);
    }
  };

  const handleNext = useCallback(() => {
    if (!verified) return;
    if (rowIdx < GROCERY_ROWS.length - 1) openItem(rowIdx + 1);
    else setStage('complete');
  }, [verified, rowIdx, openItem]);

  const runningBill = GROCERY_ROWS.reduce((sum, r, i) => {
    if (rowDone[i] || (i === rowIdx && verified)) return sum + r.totalCost;
    return sum;
  }, 0);

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'play' && verified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleNext();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('play');
      else if (stage === 'play') {
        if (rowIdx > 0) openItem(rowIdx - 1);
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
                left={<PdfStageLabel section="Let Us Do · Q1" point="Intro" detail="Grocery Store Table" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage13();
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
                  Grocery Store <span className="text-blue-600">Cost Table</span>
                </>
              }
              description="Weigh each grocery item at the counter — tap the kg sack and extra grams packet to split the price, then pick the matching total bill."
              ctaLabel="Open Grocery Counter"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key={`p13-${rowIdx}`}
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
                  <PdfStageLabel
                    section="Let Us Do · Q1"
                    point={current.item}
                    detail={`Running Receipt: ₹${runningBill.toLocaleString()}`}
                  />
                }
                slides={allSlides}
                activeIndex={1 + rowIdx}
                onSelectSlide={jumpToSlide}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !anySplitOpen;
                        setSplitWholeByRow((p) => ({ ...p, [rowIdx]: next }));
                        setSplitExtraByRow((p) => ({ ...p, [rowIdx]: next }));
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors whitespace-nowrap ${
                        anySplitOpen
                          ? 'bg-blue-50 border-blue-300 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{anySplitOpen ? 'Hide Split' : 'Show Split'}</span>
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
                      onClick={resetCurrentItem}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[2rem] font-bold text-slate-900 tracking-tight leading-snug">
                Find the cost of{' '}
                <span className="text-blue-600 tabular-nums">{current.weightText}</span> of{' '}
                {current.item} when 1 kg costs ₹{current.ratePerKg}:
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
                    Answer: <strong>₹{current.totalCost}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Full-Width Center Stage — Zero Receipt Pill Strip, Zero Nested Boxes */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-3 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <GroceryCounterVisual
                  id={current.id}
                  item={current.item}
                  wholeKg={current.wholeKg}
                  extraG={current.extraG}
                  ratePerKg={current.ratePerKg}
                  wholeCost={current.wholeCost}
                  fracCost={current.fracCost}
                  totalCost={current.totalCost}
                  splitWholeOpen={splitWhole}
                  splitExtraOpen={splitExtra}
                  onToggleWhole={() => setSplitWholeByRow((p) => ({ ...p, [rowIdx]: !p[rowIdx] }))}
                  onToggleExtra={() => setSplitExtraByRow((p) => ({ ...p, [rowIdx]: !p[rowIdx] }))}
                  selectedVal={selectedCost}
                  verified={verified}
                  isWrong={!verified && !!wrongMsg}
                />
              </div>

              {/* 4 Large Clickable Price Options */}
              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {current.options.map((opt) => {
                  const selected = selectedCost === opt;
                  const isRight = verified && opt === current.totalCost;
                  const isWrongPick = !verified && selected && !!wrongMsg;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={verified}
                      onClick={() => handleSelectOption(opt)}
                      className={`py-4 px-4 rounded-2xl border-2 text-2xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                        isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                          : isWrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      ₹{opt}
                    </button>
                  );
                })}
              </div>
            </div>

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
                    <span>Verified! {current.fracNote}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Tap the sack or extra packet to split the price, then select the ₹ total below.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={!verified} onClick={handleNext}>
                {rowIdx < GROCERY_ROWS.length - 1 ? 'Next Item' : 'Finish Receipt'}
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
              Grocery Bill <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-5">
              Grand Total across all 6 items: <strong>₹1,827</strong>
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-3 divide-x divide-y divide-slate-200 mb-7 overflow-hidden text-left">
              {GROCERY_ROWS.map((r) => (
                <div key={r.id} className="p-4">
                  <div className="inline-flex items-center gap-1.5 text-base font-medium text-slate-500">
                    <GroceryIcon id={r.id} />
                    <span>
                      {r.item} ({r.weightText})
                    </span>
                  </div>
                  <div className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
                    ₹{r.totalCost}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage13();
                  setIntroVisited(true);
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Double Lines &amp; Nitesh&apos;s Scrap Cart
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
