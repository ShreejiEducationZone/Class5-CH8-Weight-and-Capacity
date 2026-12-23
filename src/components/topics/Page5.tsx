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
  SackCompareGame,
  SackCompareStatus,
  SimpleDoubleLineStrip,
} from '../ui/Page5Visuals';

type Page5Stage = 'intro' | 'line' | 'convert' | 'complete';

interface LineOption {
  top: string;
  bot: string;
  label: string;
  grams: number;
}

interface LineLandmark {
  id: string;
  prompt: string;
  clue: string;
  topValue: string;
  botValue: string;
  askSide: 'top' | 'bot' | 'both';
  targetGrams: number;
  answerLabel: string;
  options: LineOption[];
}

const LINE_LANDMARKS: LineLandmark[] = [
  {
    id: 'm3',
    prompt: 'What gram weight matches 3 kg?',
    clue: '1 kg = 1,000 g, so 3 kg = 3,000 g.',
    topValue: '3 kg',
    botValue: '3,000 g',
    askSide: 'bot',
    targetGrams: 3000,
    answerLabel: '3,000 g',
    options: [
      { top: '3 kg', bot: '300 g', label: '300 g', grams: 300 },
      { top: '3 kg', bot: '3,000 g', label: '3,000 g', grams: 3000 },
      { top: '3 kg', bot: '30,000 g', label: '30,000 g', grams: 30000 },
    ],
  },
  {
    id: 'm4',
    prompt: 'How many kilograms match 4,000 g?',
    clue: 'Every 1,000 g equals 1 kg, so 4,000 g = 4 kg.',
    topValue: '4 kg',
    botValue: '4,000 g',
    askSide: 'top',
    targetGrams: 4000,
    answerLabel: '4 kg',
    options: [
      { top: '40 kg', bot: '4,000 g', label: '40 kg', grams: 40000 },
      { top: '400 kg', bot: '4,000 g', label: '400 kg', grams: 400000 },
      { top: '4 kg', bot: '4,000 g', label: '4 kg', grams: 4000 },
    ],
  },
  {
    id: 'm7',
    prompt: 'What gram weight matches 7 kg?',
    clue: 'Multiply kg by 1,000: 7 kg = 7,000 g.',
    topValue: '7 kg',
    botValue: '7,000 g',
    askSide: 'bot',
    targetGrams: 7000,
    answerLabel: '7,000 g',
    options: [
      { top: '7 kg', bot: '700 g', label: '700 g', grams: 700 },
      { top: '7 kg', bot: '7,000 g', label: '7,000 g', grams: 7000 },
      { top: '7 kg', bot: '70,000 g', label: '70,000 g', grams: 70000 },
    ],
  },
  {
    id: 'm8',
    prompt: 'What gram weight matches 8 kg?',
    clue: 'Count three zeros after 8: 8 kg = 8,000 g.',
    topValue: '8 kg',
    botValue: '8,000 g',
    askSide: 'bot',
    targetGrams: 8000,
    answerLabel: '8,000 g',
    options: [
      { top: '8 kg', bot: '800 g', label: '800 g', grams: 800 },
      { top: '8 kg', bot: '80,000 g', label: '80,000 g', grams: 80000 },
      { top: '8 kg', bot: '8,000 g', label: '8,000 g', grams: 8000 },
    ],
  },
  {
    id: 'm10',
    prompt: 'How many kilograms match 10,000 g?',
    clue: 'Drop the last three zeros of 10,000 g → 10 kg.',
    topValue: '10 kg',
    botValue: '10,000 g',
    askSide: 'top',
    targetGrams: 10000,
    answerLabel: '10 kg',
    options: [
      { top: '100 kg', bot: '10,000 g', label: '100 kg', grams: 100000 },
      { top: '10 kg', bot: '10,000 g', label: '10 kg', grams: 10000 },
      { top: '1 kg', bot: '10,000 g', label: '1 kg', grams: 1000 },
    ],
  },
  {
    id: 'm10_760',
    prompt: 'Which pair sits between 10 kg and 12 kg for Q(d)?',
    clue: '10 kg = 10,000 g, plus 760 g = 10,760 g.',
    topValue: '10 kg 760 g',
    botValue: '10,760 g',
    askSide: 'both',
    targetGrams: 10760,
    answerLabel: '10,760 g',
    options: [
      { top: '10 kg 76 g', bot: '10,076 g', label: '10,076 g', grams: 10076 },
      { top: '1 kg 760 g', bot: '1,760 g', label: '1,760 g', grams: 1760 },
      { top: '10 kg 760 g', bot: '10,760 g', label: '10,760 g', grams: 10760 },
    ],
  },
  {
    id: 'm12',
    prompt: 'How many kilograms match 12,000 g?',
    clue: '12,000 g equals 12 kg.',
    topValue: '12 kg',
    botValue: '12,000 g',
    askSide: 'top',
    targetGrams: 12000,
    answerLabel: '12 kg',
    options: [
      { top: '120 kg', bot: '12,000 g', label: '120 kg', grams: 120000 },
      { top: '12 kg', bot: '12,000 g', label: '12 kg', grams: 12000 },
      { top: '2 kg', bot: '12,000 g', label: '2 kg', grams: 2000 },
    ],
  },
  {
    id: 'm12_42',
    prompt: 'Which gram weight matches 12 kg 42 g for Q(f)?',
    clue: '12 kg = 12,000 g. Keep 0 in Hundreds for 42 g → 12,042 g.',
    topValue: '12 kg 42 g',
    botValue: '12,042 g',
    askSide: 'both',
    targetGrams: 12042,
    answerLabel: '12,042 g',
    options: [
      { top: '12 kg 420 g', bot: '12,420 g', label: '12,420 g', grams: 12420 },
      { top: '12 kg 42 g', bot: '12,042 g', label: '12,042 g', grams: 12042 },
      { top: '1 kg 242 g', bot: '1,242 g', label: '1,242 g', grams: 1242 },
    ],
  },
];

interface ConvOption {
  label: string;
  grams: number;
}

interface ConversionItem {
  id: string;
  label: string;
  direction: 'to-g' | 'to-kgg';
  promptLeft: string;
  expectedGrams: number;
  answerLabel: string;
  options: ConvOption[];
  clue: string;
  isBonus?: boolean;
}

const CONVERSIONS: ConversionItem[] = [
  {
    id: 'a',
    label: 'a',
    direction: 'to-g',
    promptLeft: '7 kg 67 g',
    expectedGrams: 7067,
    answerLabel: '7,067 g',
    options: [
      { label: '767 g', grams: 767 },
      { label: '7,067 g', grams: 7067 },
      { label: '7,670 g', grams: 7670 },
      { label: '70,067 g', grams: 70067 },
    ],
    clue: '7 kg = 7,000 g. Plus 67 g keeps 0 in Hundreds → 7,067 g.',
  },
  {
    id: 'b',
    label: 'b',
    direction: 'to-g',
    promptLeft: '3 kg 300 g',
    expectedGrams: 3300,
    answerLabel: '3,300 g',
    options: [
      { label: '330 g', grams: 330 },
      { label: '3,030 g', grams: 3030 },
      { label: '3,300 g', grams: 3300 },
      { label: '33,000 g', grams: 33000 },
    ],
    clue: '3 kg = 3,000 g + 300 g = 3,300 g.',
  },
  {
    id: 'c',
    label: 'c',
    direction: 'to-g',
    promptLeft: '8 kg 69 g',
    expectedGrams: 8069,
    answerLabel: '8,069 g',
    options: [
      { label: '869 g', grams: 869 },
      { label: '8,069 g', grams: 8069 },
      { label: '8,690 g', grams: 8690 },
      { label: '8,009 g', grams: 8009 },
    ],
    clue: '8 kg = 8,000 g + 69 g (0 Hundreds) = 8,069 g.',
  },
  {
    id: 'd',
    label: 'd',
    direction: 'to-kgg',
    promptLeft: '10,760 g',
    expectedGrams: 10760,
    answerLabel: '10 kg 760 g',
    options: [
      { label: '1 kg 760 g', grams: 1760 },
      { label: '10 kg 76 g', grams: 10076 },
      { label: '10 kg 760 g', grams: 10760 },
      { label: '107 kg 60 g', grams: 107060 },
    ],
    clue: 'Last 3 digits (760) are grams, and the digits before them (10) are kg.',
  },
  {
    id: 'e',
    label: 'e',
    direction: 'to-kgg',
    promptLeft: '4,080 g',
    expectedGrams: 4080,
    answerLabel: '4 kg 80 g',
    options: [
      { label: '4 kg 800 g', grams: 4800 },
      { label: '40 kg 80 g', grams: 40080 },
      { label: '4 kg 8 g', grams: 4008 },
      { label: '4 kg 80 g', grams: 4080 },
    ],
    clue: 'Last 3 digits are 080, which means 80 g (not 800 g!).',
  },
  {
    id: 'f',
    label: 'f',
    direction: 'to-kgg',
    promptLeft: '12,042 g',
    expectedGrams: 12042,
    answerLabel: '12 kg 42 g',
    options: [
      { label: '12 kg 420 g', grams: 12420 },
      { label: '12 kg 42 g', grams: 12042 },
      { label: '1 kg 242 g', grams: 1242 },
      { label: '120 kg 42 g', grams: 120042 },
    ],
    clue: 'Split off last 3 digits: 12 is kg, and 042 is just 42 g.',
  },
  {
    id: 'g',
    label: '7',
    direction: 'to-g',
    promptLeft: '15 kg 5 g',
    expectedGrams: 15005,
    answerLabel: '15,005 g',
    options: [
      { label: '155 g', grams: 155 },
      { label: '1,505 g', grams: 1505 },
      { label: '15,005 g', grams: 15005 },
      { label: '15,050 g', grams: 15050 },
    ],
    clue: '15 kg = 15,000 g + 5 g = 15,005 g (two zeros in Hundreds & Tens).',
    isBonus: true,
  },
  {
    id: 'h',
    label: '8',
    direction: 'to-kgg',
    promptLeft: '9,007 g',
    expectedGrams: 9007,
    answerLabel: '9 kg 7 g',
    options: [
      { label: '9 kg 700 g', grams: 9700 },
      { label: '9 kg 70 g', grams: 9070 },
      { label: '9 kg 7 g', grams: 9007 },
      { label: '90 kg 7 g', grams: 90007 },
    ],
    clue: '9,000 g = 9 kg, and 007 g = just 7 g.',
    isBonus: true,
  },
  {
    id: 'i',
    label: '9',
    direction: 'to-g',
    promptLeft: '14 kg 90 g',
    expectedGrams: 14090,
    answerLabel: '14,090 g',
    options: [
      { label: '1,490 g', grams: 1490 },
      { label: '14,009 g', grams: 14009 },
      { label: '14,090 g', grams: 14090 },
      { label: '14,900 g', grams: 14900 },
    ],
    clue: '14 kg = 14,000 g + 90 g (0 Hundreds) = 14,090 g.',
    isBonus: true,
  },
  {
    id: 'j',
    label: '10',
    direction: 'to-kgg',
    promptLeft: '6,500 g',
    expectedGrams: 6500,
    answerLabel: '6 kg 500 g',
    options: [
      { label: '6 kg 50 g', grams: 6050 },
      { label: '6 kg 500 g', grams: 6500 },
      { label: '65 kg', grams: 65000 },
      { label: '6 kg 5 g', grams: 6005 },
    ],
    clue: '6,000 g = 6 kg, and last 3 digits 500 = 500 g.',
    isBonus: true,
  },
];

export const Page5: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page5Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: Double Line with 2 Sacks
  const [lineIdx, setLineIdx] = useState<number>(0);
  const [filledMap, setFilledMap] = useState<Record<string, { top: string; bot: string }>>({});
  const [lineOptByIdx, setLineOptByIdx] = useState<Record<number, LineOption>>({});
  const [selectedLineOpt, setSelectedLineOpt] = useState<LineOption | null>(null);
  const [lineStatus, setLineStatus] = useState<SackCompareStatus>('idle');
  const [lineWrong, setLineWrong] = useState<string>('');

  // Stage 2: Conversions (a-f + Bonus) with 2 Sacks
  const [convIdx, setConvIdx] = useState<number>(0);
  const [convDone, setConvDone] = useState<Record<number, boolean>>({});
  const [convOptByIdx, setConvOptByIdx] = useState<Record<number, ConvOption>>({});
  const [selectedConvOpt, setSelectedConvOpt] = useState<ConvOption | null>(null);
  const [convStatus, setConvStatus] = useState<SackCompareStatus>('idle');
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

  const currentLine = LINE_LANDMARKS[lineIdx];
  const currentConv = CONVERSIONS[convIdx];

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: 'Intro: kg ↔ g Express (a–f)',
      isDone: introVisited,
    },
    ...LINE_LANDMARKS.map((m, idx) => ({
      key: m.id,
      label: idx + 2,
      title: `Q2 Double Line · Step ${idx + 1}`,
      isDone: Boolean(filledMap[m.id]),
    })),
    ...CONVERSIONS.map((c, idx) => ({
      key: `conv-${c.id}`,
      label: LINE_LANDMARKS.length + 2 + idx,
      title: c.isBonus ? `Bonus ${idx - 5}: ${c.promptLeft}` : `Q2 (${c.label}): ${c.promptLeft}`,
      isBonus: c.isBonus,
      isDone: Boolean(convDone[idx]),
    })),
  ];

  const resetAllPage5 = () => {
    setLineIdx(0);
    setFilledMap({});
    setLineOptByIdx({});
    setSelectedLineOpt(null);
    setLineStatus('idle');
    setLineWrong('');
    setConvIdx(0);
    setConvDone({});
    setConvOptByIdx({});
    setSelectedConvOpt(null);
    setConvStatus('idle');
    setConvWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentLine = () => {
    setSelectedLineOpt(null);
    setLineStatus('idle');
    setLineWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setLineOptByIdx((prev) => {
      const next = { ...prev };
      delete next[lineIdx];
      return next;
    });
    setFilledMap((prev) => {
      if (!prev[currentLine.id]) return prev;
      const next = { ...prev };
      delete next[currentLine.id];
      return next;
    });
  };

  const resetCurrentConv = () => {
    setSelectedConvOpt(null);
    setConvStatus('idle');
    setConvWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setConvOptByIdx((prev) => {
      const next = { ...prev };
      delete next[convIdx];
      return next;
    });
    setConvDone((prev) => {
      if (!prev[convIdx]) return prev;
      const next = { ...prev };
      delete next[convIdx];
      return next;
    });
  };

  const jumpToSlide = (slideIdx: number) => {
    setShowClue(false);
    setShowAnswer(false);
    setLineWrong('');
    setConvWrong('');

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }

    setIntroVisited(true);

    if (slideIdx <= LINE_LANDMARKS.length) {
      const nextLineIdx = slideIdx - 1;
      const node = LINE_LANDMARKS[nextLineIdx];
      const alreadyDone = Boolean(filledMap[node.id]);
      const savedOpt = lineOptByIdx[nextLineIdx] ?? null;
      const rightOpt = node.options.find((o) => o.grams === node.targetGrams) ?? null;
      setLineIdx(nextLineIdx);
      setSelectedLineOpt(alreadyDone ? rightOpt : savedOpt);
      setLineStatus(alreadyDone ? 'exact' : 'idle');
      setStage('line');
      return;
    }

    const nextConvIdx = Math.min(CONVERSIONS.length - 1, slideIdx - LINE_LANDMARKS.length - 1);
    const conv = CONVERSIONS[nextConvIdx];
    const alreadyDone = Boolean(convDone[nextConvIdx]);
    const savedOpt = convOptByIdx[nextConvIdx] ?? null;
    const rightOpt = conv.options.find((o) => o.grams === conv.expectedGrams) ?? null;
    setConvIdx(nextConvIdx);
    setSelectedConvOpt(alreadyDone ? rightOpt : savedOpt);
    setConvStatus(alreadyDone ? 'exact' : 'idle');
    setStage('convert');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'line') {
      const all: Record<string, { top: string; bot: string }> = {};
      LINE_LANDMARKS.forEach((m) => (all[m.id] = { top: m.topValue, bot: m.botValue }));
      setFilledMap(all);
      const right = currentLine.options.find((o) => o.label === currentLine.answerLabel) ?? null;
      setSelectedLineOpt(right);
      setLineStatus('exact');
      setLineWrong('');
    } else if (stage === 'convert') {
      const right =
        currentConv.options.find((o) => o.grams === currentConv.expectedGrams) ?? null;
      setSelectedConvOpt(right);
      setConvStatus('exact');
      setConvDone((p) => ({ ...p, [convIdx]: true }));
      setConvWrong('');
    }
  }, [revealAnswers, stage, currentLine, currentConv, convIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-5');
  }, [stage, markCompleted]);

  const handleSelectLineOpt = (opt: LineOption) => {
    if (lineStatus === 'exact') return;
    setSelectedLineOpt(opt);
    setLineOptByIdx((prev) => ({ ...prev, [lineIdx]: opt }));
    if (opt.grams === currentLine.targetGrams) {
      setLineStatus('exact');
      setLineWrong('');
      setFilledMap((prev) => ({
        ...prev,
        [currentLine.id]: { top: opt.top, bot: opt.bot },
      }));
      wonAtRef.current = Date.now();
    } else if (opt.grams > currentLine.targetGrams) {
      setLineStatus('heavy');
      setLineWrong(`${opt.label} is too heavy! ${currentLine.clue}`);
    } else {
      setLineStatus('light');
      setLineWrong(`${opt.label} is too light! ${currentLine.clue}`);
    }
  };

  const handleLineNext = () => {
    if (lineStatus !== 'exact') return;
    jumpToSlide(lineIdx + 2);
  };

  const handleSelectConvOpt = (opt: ConvOption) => {
    if (convStatus === 'exact') return;
    setSelectedConvOpt(opt);
    setConvOptByIdx((prev) => ({ ...prev, [convIdx]: opt }));
    if (opt.grams === currentConv.expectedGrams) {
      setConvStatus('exact');
      setConvWrong('');
      setConvDone((p) => ({ ...p, [convIdx]: true }));
      wonAtRef.current = Date.now();
    } else if (opt.grams > currentConv.expectedGrams) {
      setConvStatus('heavy');
      setConvWrong(`${opt.label} is too heavy (${opt.grams.toLocaleString()} g). ${currentConv.clue}`);
    } else {
      setConvStatus('light');
      setConvWrong(`${opt.label} is too light (${opt.grams.toLocaleString()} g). ${currentConv.clue}`);
    }
  };

  const handleConvNext = () => {
    if (convStatus !== 'exact') return;
    if (convIdx < CONVERSIONS.length - 1) {
      jumpToSlide(LINE_LANDMARKS.length + 2 + convIdx);
    } else {
      setStage('complete');
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'line' && lineStatus === 'exact') {
        if (Date.now() - wonAtRef.current < 800) return;
        handleLineNext();
      } else if (stage === 'convert' && convStatus === 'exact') {
        if (Date.now() - wonAtRef.current < 800) return;
        handleConvNext();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(allSlides.length - 1);
      else if (stage === 'convert') jumpToSlide(LINE_LANDMARKS.length + convIdx);
      else if (stage === 'line') jumpToSlide(lineIdx);
      else if (stage === 'intro') prevTopic();
    }
  );

  // Left sack label for Stage 1
  const lineGivenLabel =
    currentLine.askSide === 'top' ? currentLine.botValue : currentLine.topValue;
  const lineTargetPlaceholder =
    currentLine.askSide === 'top' ? '? kg' : '? g';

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
                    section="Let Us Find · Q2"
                    point="Intro"
                    detail="kg ↔ g"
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
                      resetAllPage5();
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
                  kg ↔ g Express: <span className="text-blue-600">Conversions (a–f)</span>
                </>
              }
              description="Match the matching weight sack on the double number line and convert kilograms and grams cleanly."
              ctaLabel="Start Matching Sacks"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'line' && (
          <motion.div
            key={`line-${currentLine.id}`}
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
                    section="Let Us Find · Q2"
                    point={`Double Line ${lineIdx + 1}`}
                    detail="kg ↔ g"
                  />
                }
                slides={allSlides}
                activeIndex={1 + lineIdx}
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

            {/* Open Center Stage: Compact Number Line + 2 Big Graphical Sacks + Options */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-3 py-2"
              data-no-tap="true"
            >
              <SimpleDoubleLineStrip
                nodes={LINE_LANDMARKS}
                activeIdx={lineIdx}
                filledMap={filledMap}
              />

              <div className="flex-1 min-h-0 flex items-center justify-center">
                <SackCompareGame
                  givenTitle="Given Sack"
                  givenLabel={lineGivenLabel}
                  targetTitle="Match Sack"
                  targetPlaceholder={lineTargetPlaceholder}
                  selectedLabel={selectedLineOpt?.label ?? null}
                  status={lineStatus}
                  fillRatio={
                    selectedLineOpt
                      ? selectedLineOpt.grams / currentLine.targetGrams
                      : 1
                  }
                />
              </div>

              <div className="shrink-0 w-full max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {currentLine.options.map((opt) => {
                  const selected = selectedLineOpt?.label === opt.label;
                  const isRight = lineStatus === 'exact' && opt.grams === currentLine.targetGrams;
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
                    Tap the matching weight below to fill the second sack.
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={lineStatus !== 'exact'}
                onClick={handleLineNext}
              >
                {lineIdx < LINE_LANDMARKS.length - 1
                  ? 'Next Landmark'
                  : 'Solve Conversions (a–f)'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'convert' && (
          <motion.div
            key={`convert-${currentConv.id}`}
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
                    section="Let Us Find · Q2"
                    point={currentConv.isBonus ? undefined : `(${currentConv.label})`}
                    isBonus={currentConv.isBonus}
                    bonusNumber={currentConv.isBonus ? convIdx - 5 : undefined}
                    detail={currentConv.direction === 'to-g' ? 'kg & g → g' : 'g → kg & g'}
                  />
                }
                slides={allSlides}
                activeIndex={LINE_LANDMARKS.length + 1 + convIdx}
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
                      onClick={resetCurrentConv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                {currentConv.direction === 'to-g'
                  ? `Express ${currentConv.promptLeft} in grams (g)`
                  : `Express ${currentConv.promptLeft} in kilograms and grams`}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {currentConv.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentConv.answerLabel}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Center Stage: 2 Big Graphical Boriyan + 4 Clean Option Buttons */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-4 py-3 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <SackCompareGame
                  givenTitle="Given Sack"
                  givenLabel={currentConv.promptLeft}
                  targetTitle="Your Sack"
                  targetPlaceholder={
                    currentConv.direction === 'to-g' ? '? g' : '? kg ? g'
                  }
                  selectedLabel={selectedConvOpt?.label ?? null}
                  status={convStatus}
                  fillRatio={
                    selectedConvOpt
                      ? selectedConvOpt.grams / currentConv.expectedGrams
                      : 1
                  }
                />
              </div>

              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {currentConv.options.map((opt) => {
                  const selected = selectedConvOpt?.label === opt.label;
                  const isRight =
                    convStatus === 'exact' && opt.grams === currentConv.expectedGrams;
                  const wrongPick = convStatus !== 'exact' && selected && !!convWrong;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={convStatus === 'exact'}
                      onClick={() => handleSelectConvOpt(opt)}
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
                {convWrong && convStatus !== 'exact' ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{convWrong}</span>
                  </div>
                ) : convStatus === 'exact' ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>
                      Verified! {currentConv.promptLeft} = {currentConv.answerLabel}.
                    </span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Tap the matching sack weight below.
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={convStatus !== 'exact'}
                onClick={handleConvNext}
              >
                {convIdx < CONVERSIONS.length - 1 ? 'Next' : 'Finish'}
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
              Two-Way Conversions <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              All 6 NCERT conversions (a–f) matched cleanly!
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-3 divide-x divide-y divide-slate-200 mb-7 text-left overflow-hidden">
              {CONVERSIONS.slice(0, 6).map((c) => (
                <div key={c.id} className="p-4">
                  <span className="text-sm font-medium text-slate-500">({c.label})</span>
                  <div className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                    {c.promptLeft} = <span className="text-emerald-700">{c.answerLabel}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage5();
                  setIntroVisited(true);
                  setStage('line');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Harpreet&apos;s Picnic &amp; Compare
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
