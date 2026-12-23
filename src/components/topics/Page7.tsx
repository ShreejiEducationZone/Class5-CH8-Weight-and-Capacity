import React, { useState, useEffect, useRef } from 'react';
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
  AntBalanceCompareGame,
  MgCompareStatus,
  MgDoubleLineStrip,
  PacketCompareGame,
} from '../ui/Page7Visuals';

type Page7Stage = 'intro' | 'antlab' | 'line' | 'goldsmith' | 'complete';

interface MgLineOption {
  top: string;
  bot: string;
  label: string;
  mg: number;
}

interface MgLandmark {
  id: string;
  prompt: string;
  topValue: string;
  botValue: string;
  askSide: 'top' | 'bot';
  targetMg: number;
  answerLabel: string;
  options: MgLineOption[];
  clue: string;
}

const MG_LANDMARKS: MgLandmark[] = [
  {
    id: 'm5',
    prompt: 'How many milligrams equal 5 g?',
    topValue: '5,000 mg',
    botValue: '5 g',
    askSide: 'top',
    targetMg: 5000,
    answerLabel: '5,000 mg',
    options: [
      { top: '500 mg', bot: '5 g', label: '500 mg', mg: 500 },
      { top: '5,000 mg', bot: '5 g', label: '5,000 mg', mg: 5000 },
      { top: '50,000 mg', bot: '5 g', label: '50,000 mg', mg: 50000 },
    ],
    clue: 'Multiply grams by 1,000 (1 g = 1,000 mg).',
  },
  {
    id: 'g20',
    prompt: 'How many grams equal 20,000 mg?',
    topValue: '20,000 mg',
    botValue: '20 g',
    askSide: 'bot',
    targetMg: 20000,
    answerLabel: '20 g',
    options: [
      { top: '20,000 mg', bot: '2 g', label: '2 g', mg: 2000 },
      { top: '20,000 mg', bot: '200 g', label: '200 g', mg: 200000 },
      { top: '20,000 mg', bot: '20 g', label: '20 g', mg: 20000 },
    ],
    clue: 'Drop three zeros from 20,000 mg → 20 g.',
  },
  {
    id: 'm25',
    prompt: 'How many milligrams equal 25 g?',
    topValue: '25,000 mg',
    botValue: '25 g',
    askSide: 'top',
    targetMg: 25000,
    answerLabel: '25,000 mg',
    options: [
      { top: '2,500 mg', bot: '25 g', label: '2,500 mg', mg: 2500 },
      { top: '25,000 mg', bot: '25 g', label: '25,000 mg', mg: 25000 },
      { top: '250 mg', bot: '25 g', label: '250 mg', mg: 250 },
    ],
    clue: '25 × 1,000 = 25,000 mg.',
  },
  {
    id: 'g31',
    prompt: 'How many grams match 31,000 mg?',
    topValue: '31,000 mg',
    botValue: '31 g',
    askSide: 'bot',
    targetMg: 31000,
    answerLabel: '31 g',
    options: [
      { top: '31,000 mg', bot: '310 g', label: '310 g', mg: 310000 },
      { top: '31,000 mg', bot: '3 g', label: '3 g', mg: 3000 },
      { top: '31,000 mg', bot: '31 g', label: '31 g', mg: 31000 },
    ],
    clue: 'Every 1,000 mg makes 1 g, so 31,000 mg = 31 g.',
  },
];

interface GoldOption {
  label: string;
  mg: number;
}

interface GoldsmithItem {
  id: string;
  title: string;
  prompt: string;
  givenLabel: string;
  answerMg: number;
  answerLabel: string;
  options: GoldOption[];
  clue: string;
  isBonus?: boolean;
}

const GOLDSMITH_ITEMS: GoldsmithItem[] = [
  {
    id: 'sugar',
    title: 'Q1 · Sugar Sachet',
    prompt: 'A sugar sachet weighs 5 g. Match its weight in milligrams (mg).',
    givenLabel: '5 g',
    answerMg: 5000,
    answerLabel: '5,000 mg',
    options: [
      { label: '50 mg', mg: 50 },
      { label: '500 mg', mg: 500 },
      { label: '5,000 mg', mg: 5000 },
      { label: '50,000 mg', mg: 50000 },
    ],
    clue: '1 g = 1,000 mg, so 5 g = 5,000 mg.',
  },
  {
    id: 'ornament-ex',
    title: 'Q3 · Gold Ring',
    prompt: 'A gold ring weighs 4 g 100 mg. Match its weight in milligrams (mg).',
    givenLabel: '4 g 100 mg',
    answerMg: 4100,
    answerLabel: '4,100 mg',
    options: [
      { label: '410 mg', mg: 410 },
      { label: '4,010 mg', mg: 4010 },
      { label: '4,100 mg', mg: 4100 },
      { label: '41,000 mg', mg: 41000 },
    ],
    clue: '4 g = 4,000 mg, plus 100 mg = 4,100 mg.',
  },
  {
    id: 'ornament-q4',
    title: 'Q4 · Goldsmith Ornament',
    prompt: 'An ornament weighs 10 g 500 mg. Match its weight in milligrams (mg).',
    givenLabel: '10 g 500 mg',
    answerMg: 10500,
    answerLabel: '10,500 mg',
    options: [
      { label: '1,500 mg', mg: 1500 },
      { label: '10,050 mg', mg: 10050 },
      { label: '10,500 mg', mg: 10500 },
      { label: '105,000 mg', mg: 105000 },
    ],
    clue: '10 g = 10,000 mg, plus 500 mg = 10,500 mg.',
  },
  {
    id: 'tablet',
    title: 'Vitamin Tablet',
    prompt: 'A tablet holds 2 g 50 mg. Match its weight in milligrams (mg).',
    givenLabel: '2 g 50 mg',
    answerMg: 2050,
    answerLabel: '2,050 mg',
    options: [
      { label: '250 mg', mg: 250 },
      { label: '2,050 mg', mg: 2050 },
      { label: '2,500 mg', mg: 2500 },
      { label: '20,050 mg', mg: 20050 },
    ],
    clue: 'Watch the zero trap: 2 g = 2,000 mg + 50 mg (0 Hundreds) = 2,050 mg.',
    isBonus: true,
  },
  {
    id: 'chain',
    title: 'Silver Chain',
    prompt: 'A silver chain weighs 7 g 5 mg. Match its weight in milligrams (mg).',
    givenLabel: '7 g 5 mg',
    answerMg: 7005,
    answerLabel: '7,005 mg',
    options: [
      { label: '75 mg', mg: 75 },
      { label: '705 mg', mg: 705 },
      { label: '7,050 mg', mg: 7050 },
      { label: '7,005 mg', mg: 7005 },
    ],
    clue: '7 g = 7,000 mg + 5 mg (keep two zeros in Hundreds & Tens) = 7,005 mg.',
    isBonus: true,
  },
];

export const Page7: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page7Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: Ant Lab
  const [antPick, setAntPick] = useState<number | null>(null);
  const [antStatus, setAntStatus] = useState<MgCompareStatus>('idle');
  const [antWrong, setAntWrong] = useState<string>('');

  // Stage 2: Double Number Line
  const [lineIdx, setLineIdx] = useState<number>(0);
  const [filledMap, setFilledMap] = useState<Record<string, { top: string; bot: string }>>({});
  const [lineOptByIdx, setLineOptByIdx] = useState<Record<number, MgLineOption>>({});
  const [selectedLineOpt, setSelectedLineOpt] = useState<MgLineOption | null>(null);
  const [lineStatus, setLineStatus] = useState<MgCompareStatus>('idle');
  const [lineWrong, setLineWrong] = useState<string>('');

  // Stage 3: Goldsmith 2-Item Match
  const [goldIdx, setGoldIdx] = useState<number>(0);
  const [goldDone, setGoldDone] = useState<Record<number, boolean>>({});
  const [goldOptByIdx, setGoldOptByIdx] = useState<Record<number, GoldOption>>({});
  const [selectedGoldOpt, setSelectedGoldOpt] = useState<GoldOption | null>(null);
  const [goldStatus, setGoldStatus] = useState<MgCompareStatus>('idle');
  const [goldWrong, setGoldWrong] = useState<string>('');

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

  const currentLine = MG_LANDMARKS[lineIdx];
  const currentGold = GOLDSMITH_ITEMS[goldIdx];

  const q1Item = GOLDSMITH_ITEMS[0];
  const afterQ2GoldItems = GOLDSMITH_ITEMS.slice(1);

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: 'Intro: Tiny Weights (Milligrams)',
      isDone: introVisited,
    },
    {
      key: 'antlab',
      label: 2,
      title: 'Ant Lab: 1 g = 1,000 mg',
      isDone: antStatus === 'exact',
    },
    {
      key: q1Item.id,
      label: 3,
      title: `Let Us Find · ${q1Item.title}`,
      isDone: Boolean(goldDone[0]),
    },
    ...MG_LANDMARKS.map((m, idx) => ({
      key: m.id,
      label: idx + 4,
      title: `Let Us Find · Q2 Landmark ${idx + 1}`,
      isDone: Boolean(filledMap[m.id]),
    })),
    ...afterQ2GoldItems.map((g, idx) => {
      const gIdx = idx + 1;
      return {
        key: g.id,
        label: MG_LANDMARKS.length + 4 + idx,
        title: g.isBonus ? `Bonus ${gIdx - 2} · ${g.title}` : `Let Us Find · ${g.title}`,
        isBonus: g.isBonus,
        isDone: Boolean(goldDone[gIdx]),
      };
    }),
  ];

  const resetAllPage7 = () => {
    setAntPick(null);
    setAntStatus('idle');
    setAntWrong('');
    setLineIdx(0);
    setFilledMap({});
    setLineOptByIdx({});
    setSelectedLineOpt(null);
    setLineStatus('idle');
    setLineWrong('');
    setGoldIdx(0);
    setGoldDone({});
    setGoldOptByIdx({});
    setSelectedGoldOpt(null);
    setGoldStatus('idle');
    setGoldWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentAntLab = () => {
    setAntPick(null);
    setAntStatus('idle');
    setAntWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentLine = () => {
    setSelectedLineOpt(null);
    setLineStatus('idle');
    setLineWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setLineOptByIdx((p) => {
      const next = { ...p };
      delete next[lineIdx];
      return next;
    });
    setFilledMap((p) => {
      if (!p[currentLine.id]) return p;
      const next = { ...p };
      delete next[currentLine.id];
      return next;
    });
  };

  const resetCurrentGold = () => {
    setSelectedGoldOpt(null);
    setGoldStatus('idle');
    setGoldWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setGoldOptByIdx((p) => {
      const next = { ...p };
      delete next[goldIdx];
      return next;
    });
    setGoldDone((p) => {
      if (!p[goldIdx]) return p;
      const next = { ...p };
      delete next[goldIdx];
      return next;
    });
  };

  const jumpToSlide = (slideIdx: number) => {
    setShowClue(false);
    setShowAnswer(false);
    setAntWrong('');
    setLineWrong('');
    setGoldWrong('');

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }

    setIntroVisited(true);

    if (slideIdx === 1) {
      setStage('antlab');
      return;
    }

    if (slideIdx === 2) {
      const q1 = GOLDSMITH_ITEMS[0];
      const done = Boolean(goldDone[0]);
      const rightOpt = q1.options.find((o) => o.mg === q1.answerMg) ?? null;
      setGoldIdx(0);
      setSelectedGoldOpt(done ? rightOpt : (goldOptByIdx[0] ?? null));
      setGoldStatus(done ? 'exact' : 'idle');
      setStage('goldsmith');
      return;
    }

    if (slideIdx <= MG_LANDMARKS.length + 2) {
      const nextLineIdx = slideIdx - 3;
      const node = MG_LANDMARKS[nextLineIdx];
      const done = Boolean(filledMap[node.id]);
      const rightOpt = node.options.find((o) => o.mg === node.targetMg) ?? null;
      setLineIdx(nextLineIdx);
      setSelectedLineOpt(done ? rightOpt : (lineOptByIdx[nextLineIdx] ?? null));
      setLineStatus(done ? 'exact' : 'idle');
      setStage('line');
      return;
    }

    const nextGoldIdx = Math.min(GOLDSMITH_ITEMS.length - 1, slideIdx - MG_LANDMARKS.length - 2);
    const gold = GOLDSMITH_ITEMS[nextGoldIdx];
    const done = Boolean(goldDone[nextGoldIdx]);
    const rightOpt = gold.options.find((o) => o.mg === gold.answerMg) ?? null;
    setGoldIdx(nextGoldIdx);
    setSelectedGoldOpt(done ? rightOpt : (goldOptByIdx[nextGoldIdx] ?? null));
    setGoldStatus(done ? 'exact' : 'idle');
    setStage('goldsmith');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'antlab') {
      setAntPick(1000);
      setAntStatus('exact');
      setAntWrong('');
    } else if (stage === 'line') {
      const all: Record<string, { top: string; bot: string }> = {};
      MG_LANDMARKS.forEach((m) => (all[m.id] = { top: m.topValue, bot: m.botValue }));
      setFilledMap(all);
      const right = currentLine.options.find((o) => o.label === currentLine.answerLabel) ?? null;
      setSelectedLineOpt(right);
      setLineStatus('exact');
      setLineWrong('');
    } else if (stage === 'goldsmith') {
      const right =
        currentGold.options.find((o) => o.mg === currentGold.answerMg) ?? null;
      setSelectedGoldOpt(right);
      setGoldStatus('exact');
      setGoldDone((p) => ({ ...p, [goldIdx]: true }));
      setGoldWrong('');
    }
  }, [revealAnswers, stage, currentLine, currentGold, goldIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-7');
  }, [stage, markCompleted]);

  const handleSelectAnt = (val: number) => {
    if (antStatus === 'exact') return;
    setAntPick(val);
    if (val === 1000) {
      setAntStatus('exact');
      setAntWrong('');
      wonAtRef.current = Date.now();
    } else {
      setAntStatus('light');
      setAntWrong(
        `${val} ants (${val} mg) is too light! Just like 1 kg = 1,000 g, 1 g = 1,000 mg.`
      );
    }
  };

  const handleAntNext = () => {
    if (antStatus !== 'exact') return;
    jumpToSlide(2);
  };

  const handleSelectLineOpt = (opt: MgLineOption) => {
    if (lineStatus === 'exact') return;
    setSelectedLineOpt(opt);
    setLineOptByIdx((p) => ({ ...p, [lineIdx]: opt }));
    if (opt.mg === currentLine.targetMg) {
      setLineStatus('exact');
      setLineWrong('');
      setFilledMap((prev) => ({
        ...prev,
        [currentLine.id]: { top: opt.top, bot: opt.bot },
      }));
      wonAtRef.current = Date.now();
    } else if (opt.mg > currentLine.targetMg) {
      setLineStatus('heavy');
      setLineWrong(`${opt.label} is too heavy! ${currentLine.clue}`);
    } else {
      setLineStatus('light');
      setLineWrong(`${opt.label} is too light! ${currentLine.clue}`);
    }
  };

  const handleLineNext = () => {
    if (lineStatus !== 'exact') return;
    jumpToSlide(lineIdx + 4);
  };

  const handleSelectGoldOpt = (opt: GoldOption) => {
    if (goldStatus === 'exact') return;
    setSelectedGoldOpt(opt);
    setGoldOptByIdx((p) => ({ ...p, [goldIdx]: opt }));
    if (opt.mg === currentGold.answerMg) {
      setGoldStatus('exact');
      setGoldWrong('');
      setGoldDone((p) => ({ ...p, [goldIdx]: true }));
      wonAtRef.current = Date.now();
    } else if (opt.mg > currentGold.answerMg) {
      setGoldStatus('heavy');
      setGoldWrong(`${opt.label} is too heavy! ${currentGold.clue}`);
    } else {
      setGoldStatus('light');
      setGoldWrong(`${opt.label} is too light! ${currentGold.clue}`);
    }
  };

  const handleGoldNext = () => {
    if (goldStatus !== 'exact') return;
    if (goldIdx === 0) {
      jumpToSlide(3);
    } else if (goldIdx < GOLDSMITH_ITEMS.length - 1) {
      jumpToSlide(MG_LANDMARKS.length + 3 + goldIdx);
    } else {
      setStage('complete');
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'antlab' && antStatus === 'exact') {
        if (Date.now() - wonAtRef.current < 800) return;
        handleAntNext();
      } else if (stage === 'line' && lineStatus === 'exact') {
        if (Date.now() - wonAtRef.current < 800) return;
        handleLineNext();
      } else if (stage === 'goldsmith' && goldStatus === 'exact') {
        if (Date.now() - wonAtRef.current < 800) return;
        handleGoldNext();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(allSlides.length - 1);
      else if (stage === 'goldsmith')
        jumpToSlide(goldIdx === 0 ? 1 : MG_LANDMARKS.length + 1 + goldIdx);
      else if (stage === 'line') jumpToSlide(lineIdx + 2);
      else if (stage === 'antlab') jumpToSlide(0);
      else if (stage === 'intro') prevTopic();
    }
  );

  const lineGivenLabel =
    currentLine.askSide === 'top' ? currentLine.botValue : currentLine.topValue;
  const lineTargetPlaceholder =
    currentLine.askSide === 'top' ? '? mg' : '? g';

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
                left={<PdfStageLabel section="Milligram" point="Intro" detail="1 g = 1,000 mg" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage7();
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
                  Tiny Weights: <span className="text-blue-600">Milligrams (mg)</span>
                </>
              }
              description={
                <>
                  Match ants, sugar sachets, and gold ornaments using{' '}
                  <strong className="whitespace-nowrap text-slate-900">1 g = 1,000 mg</strong>.
                </>
              }
              ctaLabel="Explore Milligrams"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'antlab' && (
          <motion.div
            key="antlab"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={<PdfStageLabel section="Milligram" point="Ant Lab" detail="1 g vs mg" />}
                slides={allSlides}
                activeIndex={1}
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
                      onClick={resetCurrentAntLab}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                How many 1 mg ants balance <span className="text-blue-600">1 gram</span>?
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: Just like 1 kg = 1,000 g, how many milligrams make 1 gram?
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>1,000 ants (1,000 mg = 1 g)</strong>
                  </div>
                )}
              </div>
            )}

            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-3 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <AntBalanceCompareGame selectedAnts={antPick} status={antStatus} />
              </div>

              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  { value: 10, label: '10 ants (10 mg)' },
                  { value: 100, label: '100 ants (100 mg)' },
                  { value: 500, label: '500 ants (500 mg)' },
                  { value: 1000, label: '1,000 ants (1,000 mg)' },
                ].map((opt) => {
                  const selected = antPick === opt.value;
                  const isRight = antStatus === 'exact' && opt.value === 1000;
                  const wrongPick = antStatus !== 'exact' && selected && !!antWrong;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={antStatus === 'exact'}
                      onClick={() => handleSelectAnt(opt.value)}
                      className={`py-4 px-3 rounded-2xl border-2 text-base sm:text-lg font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap flex items-center justify-center gap-2 ${
                        isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                          : wrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isRight && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {antWrong && antStatus !== 'exact' ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{antWrong}</span>
                  </div>
                ) : antStatus === 'exact' ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Balanced! 1 g = 1,000 mg (1,000 ants).</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Tap how many ants fill the jar to match 1 gram.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={antStatus !== 'exact'} onClick={handleAntNext}>
                Next: Sugar Sachet
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'line' && (
          <motion.div
            key={`line-${lineIdx}`}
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
                    section="Let Us Find"
                    point="Q2"
                    detail="mg ↔ g Double Line"
                  />
                }
                slides={allSlides}
                activeIndex={3 + lineIdx}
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
                      onClick={resetCurrentLine}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                {currentLine.prompt}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {currentLine.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentLine.answerLabel}</strong>
                  </div>
                )}
              </div>
            )}

            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-3 py-2"
              data-no-tap="true"
            >
              <MgDoubleLineStrip
                nodes={MG_LANDMARKS}
                activeId={currentLine.id}
                filledMap={filledMap}
              />

              <div className="flex-1 min-h-0 flex items-center justify-center">
                <PacketCompareGame
                  givenTitle="Given Pack"
                  givenLabel={lineGivenLabel}
                  targetTitle="Match Pack"
                  targetPlaceholder={lineTargetPlaceholder}
                  selectedLabel={selectedLineOpt?.label ?? null}
                  status={lineStatus}
                  fillRatio={
                    selectedLineOpt ? selectedLineOpt.mg / currentLine.targetMg : 1
                  }
                  theme="sachet"
                />
              </div>

              <div className="shrink-0 w-full max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {currentLine.options.map((opt) => {
                  const selected = selectedLineOpt?.label === opt.label;
                  const isRight = lineStatus === 'exact' && opt.mg === currentLine.targetMg;
                  const wrongPick = lineStatus !== 'exact' && selected && !!lineWrong;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={lineStatus === 'exact'}
                      onClick={() => handleSelectLineOpt(opt)}
                      className={`py-4 px-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-2 ${
                        isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                          : wrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isRight && <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {lineWrong && lineStatus !== 'exact' ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{lineWrong}</span>
                  </div>
                ) : lineStatus === 'exact' ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Exact match! {currentLine.topValue} = {currentLine.botValue}.</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Tap the matching weight below to fill the second pack.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={lineStatus !== 'exact'} onClick={handleLineNext}>
                {lineIdx < MG_LANDMARKS.length - 1
                  ? 'Next Landmark'
                  : 'Goldsmith Scale'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'goldsmith' && (
          <motion.div
            key={`gold-${goldIdx}`}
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
                    section="Let Us Find"
                    point={currentGold.isBonus ? undefined : currentGold.title}
                    isBonus={currentGold.isBonus}
                    bonusNumber={currentGold.isBonus ? goldIdx - 2 : undefined}
                    detail={currentGold.isBonus ? currentGold.title : undefined}
                  />
                }
                slides={allSlides}
                activeIndex={goldIdx === 0 ? 2 : 2 + MG_LANDMARKS.length + goldIdx}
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
                      onClick={resetCurrentGold}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                {currentGold.prompt}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {currentGold.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentGold.answerLabel}</strong>
                  </div>
                )}
              </div>
            )}

            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-3 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <PacketCompareGame
                  givenTitle="Item Weight"
                  givenLabel={currentGold.givenLabel}
                  targetTitle={goldIdx === 0 ? 'Sugar Pouch' : 'Gold Pouch'}
                  targetPlaceholder="? mg"
                  selectedLabel={selectedGoldOpt?.label ?? null}
                  status={goldStatus}
                  fillRatio={
                    selectedGoldOpt ? selectedGoldOpt.mg / currentGold.answerMg : 1
                  }
                  theme={goldIdx === 0 ? 'sachet' : 'gold'}
                />
              </div>

              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {currentGold.options.map((opt) => {
                  const selected = selectedGoldOpt?.label === opt.label;
                  const isRight = goldStatus === 'exact' && opt.mg === currentGold.answerMg;
                  const wrongPick = goldStatus !== 'exact' && selected && !!goldWrong;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={goldStatus === 'exact'}
                      onClick={() => handleSelectGoldOpt(opt)}
                      className={`py-4 px-3 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap flex items-center justify-center gap-2 ${
                        isRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900 cursor-default'
                          : wrongPick
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : selected
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isRight && <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {goldWrong && goldStatus !== 'exact' ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{goldWrong}</span>
                  </div>
                ) : goldStatus === 'exact' ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>
                      Verified! {currentGold.givenLabel} = {currentGold.answerLabel}.
                    </span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Tap the matching milligram weight below.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={goldStatus !== 'exact'} onClick={handleGoldNext}>
                {goldIdx === 0
                  ? 'Open Number Line'
                  : goldIdx < GOLDSMITH_ITEMS.length - 1
                  ? 'Next Item'
                  : 'Finish'}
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
              Milligram Lab <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              You mastered 1 g = 1,000 mg across ants, sugar sachets, and gold ornaments.
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 mb-7 overflow-hidden">
              {GOLDSMITH_ITEMS.slice(0, 3).map((g) => (
                <div key={g.id} className="p-4 flex flex-col items-center">
                  <div className="text-sm font-medium text-slate-500">{g.title}</div>
                  <div className="text-base font-bold text-emerald-700 mt-1 tabular-nums">
                    {g.givenLabel} = {g.answerLabel}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage7();
                  setIntroVisited(true);
                  setStage('antlab');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Quintals, Tonnes &amp; King&apos;s Grain
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
