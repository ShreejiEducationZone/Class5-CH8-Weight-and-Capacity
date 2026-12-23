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
import { Balance3D } from '../3d/Balance3D';
import { DigitalScales3D } from '../3d/DigitalScales3D';
import {
  Page3TrainTrack,
  SLOT_ANSWERS,
  SLOT_CLUES,
  TRACK_COLUMNS,
  TrackSlotId,
  TrackTile,
} from '../ui/Page3TrainTrack';

type Page3Stage = 'intro' | 'scales' | 'match' | 'doubleline' | 'complete';

interface MatchRound {
  id: string;
  kg: number;
  kgLabel: string;
  targetGrams: number;
  options: { grams: number; label: string }[]; // correct at index 1 or 2
  isBonus?: boolean;
}

const MATCH_ROUNDS: MatchRound[] = [
  {
    id: '5',
    kg: 5,
    kgLabel: '5 kg',
    targetGrams: 5000,
    options: [
      { grams: 500, label: '500 g' },
      { grams: 5000, label: '5,000 g' }, // index 1
      { grams: 50, label: '50 g' },
    ],
  },
  {
    id: '10',
    kg: 10,
    kgLabel: '10 kg',
    targetGrams: 10000,
    options: [
      { grams: 1000, label: '1,000 g' },
      { grams: 100, label: '100 g' },
      { grams: 10000, label: '10,000 g' }, // index 2
    ],
  },
  {
    id: '3',
    kg: 3,
    kgLabel: '3 kg',
    targetGrams: 3000,
    options: [
      { grams: 300, label: '300 g' },
      { grams: 3000, label: '3,000 g' }, // index 1
      { grams: 30000, label: '30,000 g' },
    ],
  },
  {
    id: '6',
    kg: 6,
    kgLabel: '6 kg',
    targetGrams: 6000,
    options: [
      { grams: 600, label: '600 g' },
      { grams: 60000, label: '60,000 g' },
      { grams: 6000, label: '6,000 g' }, // index 2
    ],
  },
  {
    id: '25',
    kg: 25,
    kgLabel: '25 kg',
    targetGrams: 25000,
    options: [
      { grams: 2500, label: '2,500 g' },
      { grams: 25000, label: '25,000 g' }, // index 1
      { grams: 250, label: '250 g' },
    ],
  },
  {
    id: '30',
    kg: 30,
    kgLabel: '30 kg',
    targetGrams: 30000,
    options: [
      { grams: 3000, label: '3,000 g' },
      { grams: 300, label: '300 g' },
      { grams: 30000, label: '30,000 g' }, // index 2
    ],
  },
  {
    id: 'bonus-4',
    kg: 4,
    kgLabel: '4 kg',
    targetGrams: 4000,
    options: [
      { grams: 400, label: '400 g' },
      { grams: 4000, label: '4,000 g' }, // index 1
      { grams: 40000, label: '40,000 g' },
    ],
    isBonus: true,
  },
  {
    id: 'bonus-12',
    kg: 12,
    kgLabel: '12 kg',
    targetGrams: 12000,
    options: [
      { grams: 1200, label: '1,200 g' },
      { grams: 120000, label: '120,000 g' },
      { grams: 12000, label: '12,000 g' }, // index 2
    ],
    isBonus: true,
  },
  {
    id: 'bonus-50',
    kg: 50,
    kgLabel: '50 kg',
    targetGrams: 50000,
    options: [
      { grams: 500, label: '500 g' },
      { grams: 50000, label: '50,000 g' }, // index 1
      { grams: 5000, label: '5,000 g' },
    ],
    isBonus: true,
  },
];

const TRACK_SLOT_ORDER: TrackSlotId[] = ['b3', 'arc', 'b8', 't15', 'b20', 't25', 'b30'];

export const Page3: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page3Stage>('intro');
  const [previewKg, setPreviewKg] = useState<number>(2);
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [scalesExplored, setScalesExplored] = useState<boolean>(false);

  // Match stage (strict 1-by-1 3D pan loading with preserved per-slide state)
  const [matchIdx, setMatchIdx] = useState<number>(0);
  const [matchDone, setMatchDone] = useState<Record<number, boolean>>({});
  const [matchPicks, setMatchPicks] = useState<Record<number, number>>({});
  const [testedGrams, setTestedGrams] = useState<number | null>(null);
  const [matchVerified, setMatchVerified] = useState<boolean>(false);
  const [matchWrong, setMatchWrong] = useState<string>('');

  // Double number line — top-down train track drag-and-drop state
  const [filledSlots, setFilledSlots] = useState<Partial<Record<TrackSlotId, string>>>({});
  const [wrongFeedback, setWrongFeedback] = useState<{ slotId: TrackSlotId; message: string } | null>(null);
  const [lastLockedSlot, setLastLockedSlot] = useState<TrackSlotId | null>(null);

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

  const currentMatch = MATCH_ROUNDS[matchIdx];
  const filledCount = TRACK_SLOT_ORDER.filter((id) => Boolean(filledSlots[id])).length;
  const allTrackComplete = filledCount === TRACK_SLOT_ORDER.length;
  const nextPendingSlot = TRACK_SLOT_ORDER.find((id) => !filledSlots[id]) ?? 'b3';

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: 'Intro: Different Units, Same Measure',
      isDone: introVisited,
    },
    {
      key: 'scales',
      label: 2,
      title: 'Twin Balances (2 kg = 2,000 g)',
      isDone: scalesExplored,
    },
    ...MATCH_ROUNDS.map((m, idx) => ({
      key: `match-${m.id}`,
      label: idx + 3,
      title: m.isBonus ? `Bonus ${idx - 5} · ${m.kgLabel}` : `Match ${idx + 1}: ${m.kgLabel}`,
      isBonus: m.isBonus,
      isDone: Boolean(matchDone[idx]),
    })),
    {
      key: 'doubleline',
      label: MATCH_ROUNDS.length + 3,
      title: 'Double Number Line Train Track',
      isDone: allTrackComplete,
    },
  ];

  const resetAllMatchRounds = () => {
    setMatchIdx(0);
    setMatchDone({});
    setMatchPicks({});
    setTestedGrams(null);
    setMatchVerified(false);
    setMatchWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentMatch = () => {
    setTestedGrams(null);
    setMatchVerified(false);
    setMatchWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setMatchPicks((prev) => {
      const next = { ...prev };
      delete next[matchIdx];
      return next;
    });
    setMatchDone((prev) => {
      if (!prev[matchIdx]) return prev;
      const next = { ...prev };
      delete next[matchIdx];
      return next;
    });
  };

  const resetTrainTrack = () => {
    setFilledSlots({});
    setWrongFeedback(null);
    setLastLockedSlot(null);
    setShowClue(false);
    setShowAnswer(false);
  };

  const jumpToSlide = (slideIdx: number) => {
    setShowClue(false);
    setShowAnswer(false);
    setMatchWrong('');
    setWrongFeedback(null);

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }

    if (slideIdx === 1) {
      setIntroVisited(true);
      setStage('scales');
      return;
    }

    setIntroVisited(true);
    setScalesExplored(true);

    if (slideIdx <= MATCH_ROUNDS.length + 1) {
      const nextMatchIdx = slideIdx - 2;
      const targetMatch = MATCH_ROUNDS[nextMatchIdx];
      const alreadyDone = Boolean(matchDone[nextMatchIdx]);
      setMatchIdx(nextMatchIdx);
      setMatchVerified(alreadyDone);
      setTestedGrams(alreadyDone ? targetMatch.targetGrams : (matchPicks[nextMatchIdx] ?? null));
      setStage('match');
      return;
    }

    setStage('doubleline');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'match') {
      setTestedGrams(currentMatch.targetGrams);
      setMatchVerified(true);
      setMatchDone((p) => ({ ...p, [matchIdx]: true }));
      setMatchWrong('');
    } else if (stage === 'doubleline') {
      setFilledSlots({ ...SLOT_ANSWERS });
      setWrongFeedback(null);
    }
  }, [revealAnswers, stage, currentMatch, matchIdx]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-3');
  }, [stage, markCompleted]);

  const handleMatchAction = () => {
    if (matchVerified) {
      if (matchIdx < MATCH_ROUNDS.length - 1) {
        jumpToSlide(matchIdx + 3);
      } else {
        jumpToSlide(MATCH_ROUNDS.length + 2);
      }
      return;
    }
    if (testedGrams === null) return;
    if (testedGrams === currentMatch.targetGrams) {
      setMatchWrong('');
      setMatchVerified(true);
      setMatchDone((p) => ({ ...p, [matchIdx]: true }));
      wonAtRef.current = Date.now();
    } else if (testedGrams < currentMatch.targetGrams) {
      setMatchWrong(
        `The scale tilts left because ${testedGrams.toLocaleString()} g is lighter than ${currentMatch.kgLabel}.`
      );
    } else {
      setMatchWrong(
        `The scale tilts right because ${testedGrams.toLocaleString()} g is heavier than ${currentMatch.kgLabel}.`
      );
    }
  };

  const handlePlaceTrackSlot = (slotId: TrackSlotId, tile: TrackTile) => {
    if (tile.label === SLOT_ANSWERS[slotId]) {
      setWrongFeedback(null);
      setLastLockedSlot(slotId);
      setFilledSlots((prev) => {
        const next = { ...prev, [slotId]: tile.label };
        if (TRACK_SLOT_ORDER.every((id) => Boolean(next[id]))) {
          wonAtRef.current = Date.now();
        }
        return next;
      });
      return;
    }

    // Specific balance feedback explaining WHY the train track tilted
    if (slotId === 'arc' && tile.kind !== 'mult') {
      setWrongFeedback({
        slotId,
        message: 'That red curved jump needs a × multiplier, not a weight tile!',
      });
      return;
    }
    if (slotId !== 'arc' && tile.kind === 'mult') {
      setWrongFeedback({
        slotId,
        message: `${tile.label} is a multiplier — drop it on the red × ___ arc under 1,000 g!`,
      });
      return;
    }
    const isTopKgSlot = slotId === 't15' || slotId === 't25';
    if (isTopKgSlot && tile.kind === 'g') {
      setWrongFeedback({
        slotId,
        message: `Wrong rail! The top rail uses kilograms (kg), not ${tile.label}.`,
      });
      return;
    }
    if (!isTopKgSlot && slotId !== 'arc' && tile.kind === 'kg') {
      setWrongFeedback({
        slotId,
        message: `Wrong rail! The bottom rail uses grams (g), not ${tile.label}.`,
      });
      return;
    }

    const col = TRACK_COLUMNS.find((c) => c.topBlankId === slotId || c.botBlankId === slotId);
    if (col && tile.gramsVal !== undefined) {
      const relation = tile.gramsVal < col.botGramsVal ? 'too light' : 'too heavy';
      setWrongFeedback({
        slotId,
        message: `Track unbalanced! ${col.topKgVal} kg and ${tile.label} don't match — ${tile.label} is ${relation}.`,
      });
      return;
    }

    setWrongFeedback({
      slotId,
      message: `${tile.label} does not balance this sleeper — try matching equal kg and g!`,
    });
  };

  const matchStatus: 'empty' | 'pending' | 'correct' | 'wrong' =
    testedGrams === null
      ? 'empty'
      : matchVerified
      ? 'correct'
      : matchWrong
      ? 'wrong'
      : 'pending';

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'scales') {
        setScalesExplored(true);
        jumpToSlide(2);
      } else if (stage === 'match' && matchVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleMatchAction();
      } else if (stage === 'doubleline' && allTrackComplete) {
        if (Date.now() - wonAtRef.current < 800) return;
        setStage('complete');
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(MATCH_ROUNDS.length + 2);
      else if (stage === 'doubleline') jumpToSlide(MATCH_ROUNDS.length + 1);
      else if (stage === 'match') {
        if (matchIdx > 0) jumpToSlide(matchIdx + 1);
        else jumpToSlide(1);
      } else if (stage === 'scales') jumpToSlide(0);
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
                    section="Different Units but Same Measure"
                    point="Intro"
                    detail="2 kg = 2,000 g"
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
                      setScalesExplored(false);
                      setPreviewKg(2);
                      resetAllMatchRounds();
                      resetTrainTrack();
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
                  Different Units, <span className="text-blue-600">Same Measure</span>
                </>
              }
              description={
                <>
                  Two weighing balances show <strong className="whitespace-nowrap text-slate-900">2 kg</strong> and{' '}
                  <strong className="whitespace-nowrap text-slate-900">2,000 g</strong> for the exact same bag. Explore how kilograms and grams level out in 3D.
                </>
              }
              ctaLabel="Compare Twin Balances"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'scales' && (
          <motion.div
            key="scales"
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
                    section="Different Units but Same Measure"
                    point="Balances"
                    detail="2 kg = 2,000 g"
                  />
                }
                slides={allSlides}
                activeIndex={1}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewKg(2);
                      setScalesExplored(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Why does Balance 1 say <span className="text-blue-600">{previewKg} kg</span> and Balance 2 say{' '}
                <span className="text-emerald-600">{(previewKg * 1000).toLocaleString()} g</span>?
              </h2>
            </div>

            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <DigitalScales3D mode="twin" kgValue={previewKg} />
              </div>

              <div className="w-full lg:w-[400px] shrink-0 flex flex-col gap-6" data-no-tap="true">
                <div>
                  <div className="text-base font-medium text-slate-500">Conversion Equation</div>
                  <div className="text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums mt-1">
                    {previewKg} kg ={' '}
                    <span className="text-emerald-600">{(previewKg * 1000).toLocaleString()} g</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-base font-semibold text-slate-700 mb-2">
                    <span>1 kg</span>
                    <span className="text-blue-600">{previewKg} kg</span>
                    <span>10 kg</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={previewKg}
                    onChange={(e) => {
                      setPreviewKg(Number(e.target.value));
                      setScalesExplored(true);
                    }}
                    aria-label="Bag weight in kilograms"
                    className="w-full accent-blue-600 cursor-pointer h-2.5"
                  />
                </div>

                <div className="pt-4 border-t border-slate-200 text-xl text-slate-600 leading-relaxed">
                  Every <strong>1 kilogram</strong> splits into <strong>1,000 grams</strong>. Multiply the kilograms by 1,000 to read the same bag in grams.
                </div>
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <span className="text-lg sm:text-xl font-medium text-slate-600">
                Rule: 1 kg is always 1,000 g.
              </span>
              <ActionButton
                size="md"
                onClick={() => {
                  setScalesExplored(true);
                  jumpToSlide(2);
                }}
              >
                Balance the Bags
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'match' && (
          <motion.div
            key="match"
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
                    section="Different Units but Same Measure"
                    point={currentMatch.isBonus ? undefined : `Match ${matchIdx + 1}`}
                    isBonus={currentMatch.isBonus}
                    bonusNumber={currentMatch.isBonus ? matchIdx - 5 : undefined}
                    detail={`${currentMatch.kgLabel} Balance`}
                  />
                }
                slides={allSlides}
                activeIndex={2 + matchIdx}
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
                      onClick={resetCurrentMatch}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Different units, same measure: which gram bag balances the{' '}
                <span className="text-blue-600">{currentMatch.kgLabel}</span> sack?
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-base" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: Multiply {currentMatch.kg} kg by 1,000 (add three zeros).
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentMatch.targetGrams.toLocaleString()} g</strong>
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <Balance3D
                  mode="match"
                  leftKg={currentMatch.kg}
                  rightGrams={testedGrams}
                  matchStatus={matchStatus}
                />
              </div>

              <div className="w-full lg:w-[400px] shrink-0 flex flex-col gap-4" data-no-tap="true">
                <div className="pb-3 border-b border-slate-200">
                  <div className="text-base font-medium text-slate-500">Left pan target</div>
                  <div className="text-4xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {currentMatch.kgLabel}
                  </div>
                </div>

                <div className="text-lg font-semibold text-slate-800">
                  Choose a gram bag to place on the right pan:
                </div>

                <div className="flex flex-col gap-2.5">
                  {currentMatch.options.map((opt) => {
                    const isSelected = testedGrams === opt.grams;
                    const isVerifiedCorrect = matchVerified && opt.grams === currentMatch.targetGrams;
                    const isWrongSelected = !matchVerified && !!matchWrong && isSelected;
                    return (
                      <button
                        key={opt.grams}
                        type="button"
                        disabled={matchVerified}
                        onClick={() => {
                          setTestedGrams(opt.grams);
                          setMatchPicks((prev) => ({ ...prev, [matchIdx]: opt.grams }));
                          setMatchWrong('');
                        }}
                        className={`px-5 py-3.5 rounded-xl border-2 text-left text-xl font-bold tabular-nums transition-colors flex items-center justify-between cursor-pointer ${
                          isVerifiedCorrect
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                            : isWrongSelected
                            ? 'bg-rose-50 border-rose-400 text-rose-900'
                            : isSelected
                            ? 'bg-blue-50 border-blue-600 text-blue-950'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {isVerifiedCorrect && <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />}
                        {isWrongSelected && <XCircle size={20} className="text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {matchWrong && !matchVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{matchWrong}</span>
                  </div>
                ) : matchVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>
                      Balanced! {currentMatch.kgLabel} = {currentMatch.targetGrams.toLocaleString()} g.
                    </span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {testedGrams === null
                      ? 'Pick a gram bag to load onto the right pan.'
                      : 'See how the beam sits, then click Check Balance.'}
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!matchVerified && testedGrams === null}
                onClick={handleMatchAction}
              >
                {matchVerified
                  ? matchIdx < MATCH_ROUNDS.length - 1
                    ? 'Next Bag'
                    : 'Double Number Line'
                  : 'Check Balance'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'doubleline' && (
          <motion.div
            key="doubleline"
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
                    section="Different Units but Same Measure"
                    point="Double Number Line"
                    detail={`${filledCount} / ${TRACK_SLOT_ORDER.length} balanced`}
                  />
                }
                slides={allSlides}
                activeIndex={MATCH_ROUNDS.length + 2}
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
                      onClick={resetTrainTrack}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                Balance the railway track: drag equal weights onto both rails so the train rolls smoothly!
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {SLOT_CLUES[nextPendingSlot]}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200 tabular-nums">
                    Answers: <strong>3,000 g</strong> · <strong>× 3</strong> · <strong>8,000 g</strong> ·{' '}
                    <strong>15 kg</strong> · <strong>20,000 g</strong> · <strong>25 kg</strong> ·{' '}
                    <strong>30,000 g</strong>
                  </div>
                )}
              </div>
            )}

            {/* Open Top-Down Train Track + Drag-and-Drop Weight Tray */}
            <Page3TrainTrack
              filledSlots={filledSlots}
              onPlaceSlot={handlePlaceTrackSlot}
              wrongFeedback={wrongFeedback}
              lastLockedSlot={lastLockedSlot}
              allComplete={allTrackComplete}
            />

            <div className="shrink-0 pt-2.5 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="text-base sm:text-lg font-medium text-slate-600 tabular-nums min-w-0">
                {wrongFeedback ? (
                  <span className="inline-flex items-center gap-2 text-rose-700 font-semibold">
                    <XCircle size={20} className="shrink-0 text-rose-600" />
                    <span>{wrongFeedback.message}</span>
                  </span>
                ) : allTrackComplete ? (
                  <span className="text-emerald-700 font-semibold">
                    Track complete! Every kg marker matches its exact grams on the opposite rail.
                  </span>
                ) : filledSlots.b3 && !filledSlots.arc ? (
                  <span className="text-amber-700 font-semibold">
                    3,000 g placed — now join × 3 on the bottom arc so the train can advance past 1 kg!
                  </span>
                ) : (
                  <span>
                    {filledCount} of {TRACK_SLOT_ORDER.length} track blanks filled — drag or tap tiles onto the track.
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={!allTrackComplete}
                onClick={() => setStage('complete')}
              >
                Finish Lesson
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
              kg ↔ g Relationship <span className="text-emerald-600">Mastered!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              <strong>1 kg = 1,000 g</strong> — multiply kilograms by 1,000 to convert into grams.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-3 sm:grid-cols-6 divide-x divide-y sm:divide-y-0 divide-slate-200 mb-7 overflow-hidden">
              {MATCH_ROUNDS.slice(0, 6).map((b) => (
                <div key={b.id} className="p-4">
                  <div className="text-base font-bold text-blue-700 tabular-nums">{b.kgLabel}</div>
                  <div className="text-sm font-semibold text-emerald-700 mt-1 tabular-nums">
                    {b.targetGrams.toLocaleString()} g
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllMatchRounds();
                  resetTrainTrack();
                  setPreviewKg(2);
                  setScalesExplored(false);
                  setIntroVisited(true);
                  setStage('scales');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Shrenu&apos;s Flour &amp; Shamim vs Rehan
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
