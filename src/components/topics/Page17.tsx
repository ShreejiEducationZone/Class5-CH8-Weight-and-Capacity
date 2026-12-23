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
  MilkCanCompareGame,
  BeakerPourStatus,
  playBeakerSound,
} from '../ui/BeakerCompareGame';

type Page17Stage = 'intro' | 'line' | 'ledger' | 'complete';

interface PourOption {
  label: string;
  valueMl: number;
}

interface LineStep {
  id: string;
  label: string;
  prompt: string;
  givenLabel: string;
  targetPlaceholder: '? ml' | '? L';
  targetMl: number;
  blankKey: string;
  options: PourOption[];
  answer: string;
  clue: string;
  explanation: string;
}

const LINE_STEPS: LineStep[] = [
  {
    id: 'b1',
    label: '1 L = ? ml',
    prompt: 'Fill the right milk can so it matches 1 litre (1 L):',
    givenLabel: '1 L',
    targetPlaceholder: '? ml',
    targetMl: 1000,
    blankKey: 'b1',
    options: [
      { label: '100 ml', valueMl: 100 },
      { label: '1,000 ml', valueMl: 1000 },
      { label: '10,000 ml', valueMl: 10000 },
      { label: '500 ml', valueMl: 500 },
    ],
    answer: '1,000 ml',
    clue: 'Remember the basic conversion: how many millilitres make 1 full litre?',
    explanation: '1 litre (1 L) = 1,000 millilitres (1,000 ml).',
  },
  {
    id: 'bhalerao',
    label: "Bhalerao's 2 L",
    prompt: 'Khayal chacha delivers 2 L to Bhalerao’s family. Pour the matching ml amount:',
    givenLabel: '2 L',
    targetPlaceholder: '? ml',
    targetMl: 2000,
    blankKey: 'b2',
    options: [
      { label: '200 ml', valueMl: 200 },
      { label: '2,000 ml', valueMl: 2000 },
      { label: '20,000 ml', valueMl: 20000 },
      { label: '20 ml', valueMl: 20 },
    ],
    answer: '2,000 ml',
    clue: 'Since 1 L = 1,000 ml, multiply 2 L by 1,000.',
    explanation: '1 L = 1,000 ml, so 2 L = 2,000 ml.',
  },
  {
    id: 'b6',
    label: '6 L → ? ml',
    prompt: 'Convert 6 litres (6 L) into millilitres to match the left milk can:',
    givenLabel: '6 L',
    targetPlaceholder: '? ml',
    targetMl: 6000,
    blankKey: 'b6',
    options: [
      { label: '600 ml', valueMl: 600 },
      { label: '60 ml', valueMl: 60 },
      { label: '6,000 ml', valueMl: 6000 },
      { label: '60,000 ml', valueMl: 60000 },
    ],
    answer: '6,000 ml',
    clue: 'Multiply the number of litres (6) by 1,000 ml.',
    explanation: '6 × 1,000 ml = 6,000 ml.',
  },
  {
    id: 'b8',
    label: '8 L → ? ml',
    prompt: 'Pour the exact millilitre volume equal to 8 litres (8 L):',
    givenLabel: '8 L',
    targetPlaceholder: '? ml',
    targetMl: 8000,
    blankKey: 'b8',
    options: [
      { label: '800 ml', valueMl: 800 },
      { label: '8,000 ml', valueMl: 8000 },
      { label: '80,000 ml', valueMl: 80000 },
      { label: '1,800 ml', valueMl: 1800 },
    ],
    answer: '8,000 ml',
    clue: 'Multiply the number of litres (8) by 1,000 ml.',
    explanation: '8 × 1,000 ml = 8,000 ml.',
  },
  {
    id: 't12',
    label: '12,000 ml → ? L',
    prompt: 'Convert millilitres to litres! How many litres equal 12,000 ml?',
    givenLabel: '12,000 ml',
    targetPlaceholder: '? L',
    targetMl: 12000,
    blankKey: 't12',
    options: [
      { label: '120 L', valueMl: 120000 },
      { label: '2 L', valueMl: 2000 },
      { label: '12 L', valueMl: 12000 },
      { label: '1,200 L', valueMl: 1200000 },
    ],
    answer: '12 L',
    clue: 'Divide 12,000 ml by 1,000 (drop the three zeros) to find litres.',
    explanation: '12,000 ÷ 1,000 = 12 litres.',
  },
  {
    id: 'b14',
    label: '14 L → ? ml',
    prompt: 'Convert 14 litres (14 L) into millilitres:',
    givenLabel: '14 L',
    targetPlaceholder: '? ml',
    targetMl: 14000,
    blankKey: 'b14',
    options: [
      { label: '1,400 ml', valueMl: 1400 },
      { label: '14,000 ml', valueMl: 14000 },
      { label: '10,400 ml', valueMl: 10400 },
      { label: '140,000 ml', valueMl: 140000 },
    ],
    answer: '14,000 ml',
    clue: 'Multiply 14 litres by 1,000 ml (place three zeros after 14).',
    explanation: '14 × 1,000 ml = 14,000 ml.',
  },
  {
    id: 't20',
    label: '20,000 ml → ? L',
    prompt: 'How many litres equal 20,000 ml?',
    givenLabel: '20,000 ml',
    targetPlaceholder: '? L',
    targetMl: 20000,
    blankKey: 't20',
    options: [
      { label: '2 L', valueMl: 2000 },
      { label: '200 L', valueMl: 200000 },
      { label: '20 L', valueMl: 20000 },
      { label: '2,000 L', valueMl: 2000000 },
    ],
    answer: '20 L',
    clue: 'Divide 20,000 ml by 1,000 to convert ml into litres.',
    explanation: '20,000 ÷ 1,000 = 20 litres.',
  },
  {
    id: 't25',
    label: '25,000 ml → ? L',
    prompt: 'Final double-line check! How many litres equal 25,000 ml?',
    givenLabel: '25,000 ml',
    targetPlaceholder: '? L',
    targetMl: 25000,
    blankKey: 't25',
    options: [
      { label: '25 L', valueMl: 25000 },
      { label: '250 L', valueMl: 250000 },
      { label: '2,500 L', valueMl: 2500000 },
      { label: '5 L', valueMl: 5000 },
    ],
    answer: '25 L',
    clue: 'Divide 25,000 ml by 1,000 to convert ml into litres.',
    explanation: '25,000 ÷ 1,000 = 25 litres.',
  },
];

interface MilkRow {
  id: string;
  family: string;
  shortName: string;
  givenSide: 'l' | 'ml';
  givenText: string;
  targetPlaceholder: '? ml' | '? L';
  targetLitres: number;
  targetMl: number;
  options: PourOption[];
  answer: string;
  clue: string;
  explanation: string;
}

const LEDGER_ROWS: MilkRow[] = [
  {
    id: 'arora',
    family: "Arora's Family",
    shortName: 'Arora',
    givenSide: 'l',
    givenText: '8 L',
    targetPlaceholder: '? ml',
    targetLitres: 8,
    targetMl: 8000,
    options: [
      { label: '800 ml', valueMl: 800 },
      { label: '8,000 ml', valueMl: 8000 },
      { label: '80,000 ml', valueMl: 80000 },
      { label: '1,800 ml', valueMl: 1800 },
    ],
    answer: '8,000 ml',
    clue: 'Multiply 8 L by 1,000 ml (1 L = 1,000 ml).',
    explanation: '8 L = 8 × 1,000 ml = 8,000 ml.',
  },
  {
    id: 'nair',
    family: "Nair's Family",
    shortName: 'Nair',
    givenSide: 'l',
    givenText: '14 L',
    targetPlaceholder: '? ml',
    targetLitres: 14,
    targetMl: 14000,
    options: [
      { label: '1,400 ml', valueMl: 1400 },
      { label: '14,000 ml', valueMl: 14000 },
      { label: '10,400 ml', valueMl: 10400 },
      { label: '140,000 ml', valueMl: 140000 },
    ],
    answer: '14,000 ml',
    clue: 'Multiply 14 L by 1,000 ml (1 L = 1,000 ml).',
    explanation: '14 L = 14 × 1,000 ml = 14,000 ml.',
  },
  {
    id: 'shri',
    family: "Shrivastava's Family",
    shortName: 'Shrivastava',
    givenSide: 'ml',
    givenText: '12,000 ml',
    targetPlaceholder: '? L',
    targetLitres: 12,
    targetMl: 12000,
    options: [
      { label: '120 L', valueMl: 120000 },
      { label: '2 L', valueMl: 2000 },
      { label: '12 L', valueMl: 12000 },
      { label: '1,200 L', valueMl: 1200000 },
    ],
    answer: '12 L',
    clue: 'Divide 12,000 ml by 1,000 (drop the three zeros) to find litres.',
    explanation: '12,000 ml ÷ 1,000 = 12 L.',
  },
  {
    id: 'das',
    family: "Das's Family",
    shortName: 'Das',
    givenSide: 'ml',
    givenText: '20,000 ml',
    targetPlaceholder: '? L',
    targetLitres: 20,
    targetMl: 20000,
    options: [
      { label: '2 L', valueMl: 2000 },
      { label: '200 L', valueMl: 200000 },
      { label: '20 L', valueMl: 20000 },
      { label: '2,000 L', valueMl: 2000000 },
    ],
    answer: '20 L',
    clue: 'Divide 20,000 ml by 1,000 to convert ml into litres.',
    explanation: '20,000 ml ÷ 1,000 = 20 L.',
  },
  {
    id: 'rao',
    family: "Rao's Family",
    shortName: 'Rao',
    givenSide: 'ml',
    givenText: '25,000 ml',
    targetPlaceholder: '? L',
    targetLitres: 25,
    targetMl: 25000,
    options: [
      { label: '25 L', valueMl: 25000 },
      { label: '250 L', valueMl: 250000 },
      { label: '2,500 L', valueMl: 2500000 },
      { label: '5 L', valueMl: 5000 },
    ],
    answer: '25 L',
    clue: 'Divide 25,000 ml by 1,000 to convert ml into litres.',
    explanation: '25,000 ml ÷ 1,000 = 25 L.',
  },
];

export const Page17: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page17Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: 8 Twin Milk-Can Challenges + Double Number Line
  const [lineIdx, setLineIdx] = useState<number>(0);
  const [filledLine, setFilledLine] = useState<Record<string, string>>({});
  const [lineSelectedByIdx, setLineSelectedByIdx] = useState<Record<number, PourOption | null>>({});
  const [lineStatusByIdx, setLineStatusByIdx] = useState<Record<number, BeakerPourStatus>>({});
  const [lineWrong, setLineWrong] = useState<string>('');

  // Stage 2: 5 Family Milk-Can Deliveries (One-by-one visual Milk-Can game, no table!)
  const [rowIdx, setRowIdx] = useState<number>(0);
  const [ledgerDoneMap, setLedgerDoneMap] = useState<Record<string, string>>({});
  const [ledgerSelectedByIdx, setLedgerSelectedByIdx] = useState<Record<number, PourOption | null>>({});
  const [ledgerStatusByIdx, setLedgerStatusByIdx] = useState<Record<number, BeakerPourStatus>>({});
  const [ledgerWrong, setLedgerWrong] = useState<string>('');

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

  const currentLine = LINE_STEPS[lineIdx];
  const currentRow = LEDGER_ROWS[rowIdx];

  const lineVerified = Boolean(filledLine[currentLine.blankKey]);
  const selectedOpt = lineSelectedByIdx[lineIdx] ?? null;
  const pourStatus: BeakerPourStatus = lineVerified ? 'exact' : lineStatusByIdx[lineIdx] ?? 'idle';

  const ledgerVerified = Boolean(ledgerDoneMap[currentRow.id]);
  const ledgerSelectedOpt = ledgerSelectedByIdx[rowIdx] ?? null;
  const ledgerPourStatus: BeakerPourStatus = ledgerVerified
    ? 'exact'
    : ledgerStatusByIdx[rowIdx] ?? 'idle';

  const openLineStep = (idx: number) => {
    setLineIdx(idx);
    setLineWrong('');
    setShowClue(false);
    setShowAnswer(revealAnswers);
  };

  const resetCurrentLineStep = () => {
    const blankKey = LINE_STEPS[lineIdx].blankKey;
    setFilledLine((p) => {
      const next = { ...p };
      delete next[blankKey];
      return next;
    });
    setLineSelectedByIdx((p) => ({ ...p, [lineIdx]: null }));
    setLineStatusByIdx((p) => ({ ...p, [lineIdx]: 'idle' }));
    setLineWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const openLedgerRow = (idx: number) => {
    setRowIdx(idx);
    setLedgerWrong('');
    setShowClue(false);
    setShowAnswer(revealAnswers);
  };

  const resetCurrentLedgerRow = () => {
    const rowId = LEDGER_ROWS[rowIdx].id;
    setLedgerDoneMap((p) => {
      const next = { ...p };
      delete next[rowId];
      return next;
    });
    setLedgerSelectedByIdx((p) => ({ ...p, [rowIdx]: null }));
    setLedgerStatusByIdx((p) => ({ ...p, [rowIdx]: 'idle' }));
    setLedgerWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetAllPage17 = () => {
    setLineIdx(0);
    setFilledLine({});
    setLineSelectedByIdx({});
    setLineStatusByIdx({});
    setLineWrong('');
    setRowIdx(0);
    setLedgerDoneMap({});
    setLedgerSelectedByIdx({});
    setLedgerStatusByIdx({});
    setLedgerWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const allSlides = [
    { key: 'intro', label: 1, title: 'Intro', isDone: introVisited },
    ...LINE_STEPS.map((s, idx) => ({
      key: s.id,
      label: 2 + idx,
      title: `Double Line · ${s.label}`,
      isDone: Boolean(filledLine[s.blankKey]),
    })),
    ...LEDGER_ROWS.map((r, idx) => ({
      key: r.id,
      label: 10 + idx,
      title: `Family Delivery · ${r.family}`,
      isDone: Boolean(ledgerDoneMap[r.id]),
    })),
  ];

  const jumpToSlide = (slideIdx: number) => {
    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    setIntroVisited(true);
    if (slideIdx <= LINE_STEPS.length) {
      openLineStep(slideIdx - 1);
      setStage('line');
      return;
    }
    openLedgerRow(slideIdx - 1 - LINE_STEPS.length);
    setStage('ledger');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'line') {
      const rightOpt =
        currentLine.options.find((o) => o.label === currentLine.answer) ?? {
          label: currentLine.answer,
          valueMl: currentLine.targetMl,
        };
      setLineSelectedByIdx((p) => ({ ...p, [lineIdx]: rightOpt }));
      setLineStatusByIdx((p) => ({ ...p, [lineIdx]: 'exact' }));
      setFilledLine((p) => ({ ...p, [currentLine.blankKey]: currentLine.answer }));
      setLineWrong('');
    } else if (stage === 'ledger') {
      const rightOpt =
        currentRow.options.find((o) => o.label === currentRow.answer) ?? {
          label: currentRow.answer,
          valueMl: currentRow.targetMl,
        };
      setLedgerSelectedByIdx((p) => ({ ...p, [rowIdx]: rightOpt }));
      setLedgerStatusByIdx((p) => ({ ...p, [rowIdx]: 'exact' }));
      setLedgerDoneMap((p) => ({ ...p, [currentRow.id]: currentRow.answer }));
      setLedgerWrong('');
    }
  }, [revealAnswers, stage, currentLine, currentRow, lineIdx, rowIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-17');
  }, [stage, markCompleted]);

  const handleSelectOption = (opt: PourOption) => {
    if (lineVerified) return;
    setLineSelectedByIdx((p) => ({ ...p, [lineIdx]: opt }));

    if (opt.valueMl === currentLine.targetMl) {
      setLineStatusByIdx((p) => ({ ...p, [lineIdx]: 'exact' }));
      setLineWrong('');
      setFilledLine((p) => ({ ...p, [currentLine.blankKey]: currentLine.answer }));
      wonAtRef.current = Date.now();
      playBeakerSound('exact');
    } else if (opt.valueMl > currentLine.targetMl) {
      setLineStatusByIdx((p) => ({ ...p, [lineIdx]: 'overflow' }));
      setLineWrong(
        `Overflow! ${opt.label} is too much — the milk can cracked! Try a smaller amount.`
      );
      playBeakerSound('overflow');
    } else {
      setLineStatusByIdx((p) => ({ ...p, [lineIdx]: 'underfill' }));
      setLineWrong(
        `Too little! ${opt.label} is less than ${currentLine.givenLabel}. Try a larger amount.`
      );
      playBeakerSound('underfill');
    }
  };

  const handleSelectLedgerOption = (opt: PourOption) => {
    if (ledgerVerified) return;
    setLedgerSelectedByIdx((p) => ({ ...p, [rowIdx]: opt }));

    if (opt.valueMl === currentRow.targetMl) {
      setLedgerStatusByIdx((p) => ({ ...p, [rowIdx]: 'exact' }));
      setLedgerWrong('');
      setLedgerDoneMap((p) => ({ ...p, [currentRow.id]: currentRow.answer }));
      wonAtRef.current = Date.now();
      playBeakerSound('exact');
    } else if (opt.valueMl > currentRow.targetMl) {
      setLedgerStatusByIdx((p) => ({ ...p, [rowIdx]: 'overflow' }));
      setLedgerWrong(
        `Overflow! ${opt.label} spilled out and cracked the milk can! Try a smaller amount.`
      );
      playBeakerSound('overflow');
    } else {
      setLedgerStatusByIdx((p) => ({ ...p, [rowIdx]: 'underfill' }));
      setLedgerWrong(
        `Too little! ${opt.label} is less than ${currentRow.givenText}. Try a larger amount.`
      );
      playBeakerSound('underfill');
    }
  };

  const handleLineNext = () => {
    if (!lineVerified) return;
    if (lineIdx < LINE_STEPS.length - 1) {
      openLineStep(lineIdx + 1);
    } else {
      openLedgerRow(0);
      setStage('ledger');
    }
  };

  const handleLedgerNext = () => {
    if (!ledgerVerified) return;
    if (rowIdx < LEDGER_ROWS.length - 1) {
      openLedgerRow(rowIdx + 1);
    } else {
      setStage('complete');
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'line' && lineVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleLineNext();
      } else if (stage === 'ledger' && ledgerVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleLedgerNext();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') setStage('ledger');
      else if (stage === 'ledger') {
        if (rowIdx > 0) openLedgerRow(rowIdx - 1);
        else setStage('line');
      } else if (stage === 'line') {
        if (lineIdx > 0) openLineStep(lineIdx - 1);
        else setStage('intro');
      } else if (stage === 'intro') prevTopic();
    }
  );

  const lineCols = [
    { topFixed: '1 L', botBlank: 'b1' },
    { topFixed: '2 L', botBlank: 'b2' },
    { topFixed: '6 L', botBlank: 'b6' },
    { topFixed: '8 L', botBlank: 'b8' },
    { topBlank: 't12', botFixed: '12,000 ml' },
    { topFixed: '14 L', botBlank: 'b14' },
    { topBlank: 't20', botFixed: '20,000 ml' },
    { topBlank: 't25', botFixed: '25,000 ml' },
  ];

  const fillRatio = lineVerified
    ? 1
    : selectedOpt
    ? selectedOpt.valueMl / currentLine.targetMl
    : 0;
  const ledgerFillRatio = ledgerVerified
    ? 1
    : ledgerSelectedOpt
    ? ledgerSelectedOpt.valueMl / currentRow.targetMl
    : 0;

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
                left={<PdfStageLabel section="The Milkman's Delivery" point="Intro" detail="Milk Can Conversions" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage17();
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
                  Khayal Chacha&apos;s <span className="text-blue-600">Milk Delivery</span>
                </>
              }
              description="Pour milk to match twin L ↔ ml milk cans without spilling or falling short, then deliver milk cans to 5 families."
              ctaLabel="Start Milk Delivery"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'line' && (
          <motion.div
            key={`p17-line-${lineIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header Row 1 */}
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="The Milkman's Delivery"
                    point={
                      lineIdx === 0
                        ? '1 L = 1,000 ml'
                        : lineIdx === 1
                        ? "Bhalerao's 2 L"
                        : 'Double Line'
                    }
                    detail={lineIdx <= 1 ? undefined : currentLine.label}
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
                      onClick={resetCurrentLineStep}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[1.85rem] font-bold text-slate-900 tracking-tight leading-snug">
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
                    Answer: <strong>{currentLine.answer}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Center Stage: Compact Double Number Line + Twin Milk Cans + 4 Options */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-2 py-1.5 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              {/* Compact Double Number Line Tracker */}
              <div className="w-full grid grid-cols-4 sm:grid-cols-8 gap-1.5 items-center shrink-0 bg-slate-50/70 border border-slate-200/80 rounded-2xl px-3 py-2">
                {lineCols.map((col, idx) => {
                  const topActive = col.topBlank === currentLine.blankKey;
                  const botActive = col.botBlank === currentLine.blankKey;
                  const topDone = col.topBlank && filledLine[col.topBlank];
                  const botDone = col.botBlank && filledLine[col.botBlank];
                  return (
                    <div key={idx} className="flex flex-col items-center">
                      <div className="h-7 flex items-center justify-center">
                        {col.topFixed ? (
                          <span className="text-sm font-bold text-slate-800 tabular-nums whitespace-nowrap">
                            {col.topFixed}
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded-lg border text-sm font-bold tabular-nums whitespace-nowrap ${
                              topDone
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : topActive
                                ? 'bg-blue-50 border-blue-600 text-blue-900'
                                : 'bg-white border-dashed border-slate-300 text-slate-400'
                            }`}
                          >
                            {topDone || (topActive && selectedOpt?.label) || '? L'}
                          </span>
                        )}
                      </div>

                      <div className="w-full flex items-center justify-center relative h-2.5">
                        <div className="w-full h-[1.5px] bg-slate-400" />
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-600 absolute" />
                      </div>

                      <div className="h-7 flex items-center justify-center">
                        {col.botFixed ? (
                          <span className="text-sm font-bold text-slate-800 tabular-nums whitespace-nowrap">
                            {col.botFixed}
                          </span>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded-lg border text-sm font-bold tabular-nums whitespace-nowrap ${
                              botDone
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : botActive
                                ? 'bg-blue-50 border-blue-600 text-blue-900'
                                : 'bg-white border-dashed border-slate-300 text-slate-400'
                            }`}
                          >
                            {botDone || (botActive && selectedOpt?.label) || '? ml'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Twin Milk Can Visual Pour Arena */}
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <MilkCanCompareGame
                  givenTitle="Given Milk Can"
                  givenLabel={currentLine.givenLabel}
                  targetTitle="Your Milk Can"
                  targetPlaceholder={currentLine.targetPlaceholder}
                  selectedLabel={lineVerified ? currentLine.answer : selectedOpt?.label ?? null}
                  status={pourStatus}
                  fillRatio={fillRatio}
                />
              </div>

              {/* 4 Selectable Option Buttons */}
              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {currentLine.options.map((opt) => {
                  const selected = selectedOpt?.label === opt.label;
                  const verifiedRight = lineVerified && opt.label === currentLine.answer;
                  const wrongPick = !lineVerified && selected && pourStatus !== 'idle';
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={lineVerified}
                      onClick={() => handleSelectOption(opt)}
                      className={`py-3.5 px-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                        verifiedRight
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

            {/* Bottom Action Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {lineWrong && !lineVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{lineWrong}</span>
                  </div>
                ) : lineVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Exact match! {currentLine.explanation}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Select an option below to pour milk into the right milk can.
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!lineVerified}
                onClick={handleLineNext}
              >
                {lineIdx < LINE_STEPS.length - 1 ? 'Next Milk Can' : 'Next: Family Deliveries'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'ledger' && (
          <motion.div
            key={`p17-row-${rowIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Header Row 1 */}
            <div className="shrink-0 flex flex-col gap-1.5">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="The Milkman's Delivery"
                    point="Family Deliveries"
                    detail={currentRow.family}
                  />
                }
                slides={allSlides}
                activeIndex={1 + LINE_STEPS.length + rowIdx}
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
                      onClick={resetCurrentLedgerRow}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-[1.85rem] font-bold text-slate-900 tracking-tight leading-snug">
                Khayal chacha delivers{' '}
                <span className="text-blue-600">{currentRow.givenText}</span> of milk to{' '}
                {currentRow.family}. Fill the matching can:
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-1.5 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {currentRow.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentRow.answer}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Center Stage: Compact 5-Family Route Strip + Twin Milk Cans + 4 Options */}
            <div
              className="flex-1 min-h-0 flex flex-col justify-between gap-2 py-1.5 max-w-5xl mx-auto w-full"
              data-no-tap="true"
            >
              {/* Compact 5-Family Delivery Strip (replaces table) */}
              <div className="w-full grid grid-cols-5 gap-2 shrink-0 bg-slate-50/70 border border-slate-200/80 rounded-2xl px-3 py-2">
                {LEDGER_ROWS.map((r, idx) => {
                  const isActive = idx === rowIdx;
                  const doneVal = ledgerDoneMap[r.id];
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => openLedgerRow(idx)}
                      className={`px-2.5 py-1.5 rounded-xl border text-center transition-colors cursor-pointer ${
                        doneVal
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                          : isActive
                          ? 'bg-blue-50 border-blue-600 text-blue-950'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-sm font-bold truncate">{r.shortName}</div>
                      <div className="text-sm font-semibold tabular-nums whitespace-nowrap">
                        {r.givenText} → {doneVal ?? (isActive && ledgerSelectedOpt?.label ? ledgerSelectedOpt.label : r.targetPlaceholder)}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Twin Milk Can Visual Game for Current Family */}
              <div className="flex-1 min-h-0 flex items-center justify-center">
                <MilkCanCompareGame
                  givenTitle={`${currentRow.shortName}'s Order`}
                  givenLabel={currentRow.givenText}
                  targetTitle="Delivery Can"
                  targetPlaceholder={currentRow.targetPlaceholder}
                  selectedLabel={ledgerVerified ? currentRow.answer : ledgerSelectedOpt?.label ?? null}
                  status={ledgerPourStatus}
                  fillRatio={ledgerFillRatio}
                />
              </div>

              {/* 4 Selectable Option Buttons */}
              <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {currentRow.options.map((opt) => {
                  const selected = ledgerSelectedOpt?.label === opt.label;
                  const verifiedRight = ledgerVerified && opt.label === currentRow.answer;
                  const wrongPick =
                    !ledgerVerified && selected && ledgerPourStatus !== 'idle';
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={ledgerVerified}
                      onClick={() => handleSelectLedgerOption(opt)}
                      className={`py-3.5 px-4 rounded-2xl border-2 text-lg sm:text-xl font-bold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
                        verifiedRight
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

            {/* Bottom Action Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {ledgerWrong && !ledgerVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{ledgerWrong}</span>
                  </div>
                ) : ledgerVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Exact match! {currentRow.explanation}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Select an option below to pour milk into {currentRow.shortName}&apos;s delivery can.
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!ledgerVerified}
                onClick={handleLedgerNext}
              >
                {rowIdx < LEDGER_ROWS.length - 1 ? 'Next Family' : 'Finish'}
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
            className="flex-1 min-h-0 flex flex-col items-center justify-center text-center max-w-4xl mx-auto"
          >
            <div className="mb-3">
              <Mascot3D mood="dance" width={118} height={126} />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2">
              Milk Delivery <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-lg text-slate-600 mb-6">
              You matched all 8 milk-can conversions and delivered milk to all 5 families.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-5 divide-x divide-y sm:divide-y-0 divide-slate-200 mb-7 overflow-hidden">
              {LEDGER_ROWS.map((r) => (
                <div key={r.id} className="p-4 flex flex-col items-center">
                  <span className="text-sm font-medium text-slate-500">{r.family}</span>
                  <span className="text-lg font-bold text-emerald-700 mt-1 tabular-nums whitespace-nowrap">
                    {r.targetLitres} L = {(r.targetLitres * 1000).toLocaleString()} ml
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage17();
                  setIntroVisited(true);
                  setStage('line');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base cursor-pointer"
              >
                <RotateCcw size={16} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Dev&apos;s Milk &amp; Conversions
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
