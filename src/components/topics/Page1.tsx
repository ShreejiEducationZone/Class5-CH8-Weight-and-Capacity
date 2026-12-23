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
import { RoomProp3D, RoomPropId } from '../3d/RoomProp3D';

type Page1Stage = 'intro' | 'warmup' | 'play' | 'complete';

interface HouseItem {
  id: RoomPropId;
  num: number;
  name: string;
  recordedWeight: string;
  isCorrect: boolean;
  fixedWeight: string;
  fixOptions?: string[];
  reason: string;
  roomZone: string;
  isBonus?: boolean;
}

const HOUSE_ITEMS: HouseItem[] = [
  {
    id: 'almirah',
    num: 1,
    name: 'Iron Almirah',
    recordedWeight: '40 g',
    isCorrect: false,
    fixedWeight: '40 kg',
    fixOptions: ['40 g', '40 kg', '400 g'], // correct at index 1
    reason: '40 g is as light as a small biscuit. A heavy iron almirah weighs about 40 kg.',
    roomZone: 'Bedroom Corner',
  },
  {
    id: 'bed',
    num: 2,
    name: 'Bed',
    recordedWeight: '60 kg',
    isCorrect: true,
    fixedWeight: '60 kg',
    reason: 'A wooden bed is heavy and is measured in kilograms (60 kg).',
    roomZone: 'Bedroom Center',
  },
  {
    id: 'rice',
    num: 3,
    name: 'Rice Bag',
    recordedWeight: '5 kg',
    isCorrect: true,
    fixedWeight: '5 kg',
    reason: 'A household sack of rice commonly weighs 5 kg.',
    roomZone: 'Floor Storage',
  },
  {
    id: 'sofa',
    num: 4,
    name: 'Sofa',
    recordedWeight: '30 g',
    isCorrect: false,
    fixedWeight: '30 kg',
    fixOptions: ['30 g', '300 g', '30 kg'], // correct at index 2
    reason: '30 g is lighter than a chocolate bar. A sofa is heavy and weighs about 30 kg.',
    roomZone: 'Sitting Area',
  },
  {
    id: 'bucket',
    num: 5,
    name: 'Bucket',
    recordedWeight: '1 kg 800 g',
    isCorrect: true,
    fixedWeight: '1 kg 800 g',
    reason: 'A sturdy bucket weighs a little under 2 kg (1 kg 800 g).',
    roomZone: 'Utility Area',
  },
  {
    id: 'bottle',
    num: 6,
    name: 'Water Bottle',
    recordedWeight: '650 g',
    isCorrect: true,
    fixedWeight: '650 g',
    reason: 'A filled school bottle weighs less than 1 kg — around 650 g.',
    roomZone: 'Side Table',
  },
  {
    id: 'fridge',
    num: 7,
    name: 'Refrigerator',
    recordedWeight: '50 g',
    isCorrect: false,
    fixedWeight: '50 kg',
    fixOptions: ['500 g', '50 kg', '50 g'], // correct at index 1
    reason: '50 g is the weight of a small lemon. A refrigerator weighs about 50 kg.',
    roomZone: 'Kitchen Wall',
  },
  {
    id: 'pencil',
    num: 8,
    name: 'Wooden Pencil',
    recordedWeight: '8 g',
    isCorrect: true,
    fixedWeight: '8 g',
    reason: 'A pencil is very light — around 8 g.',
    roomZone: 'Study Desk',
    isBonus: true,
  },
  {
    id: 'bicycle',
    num: 9,
    name: 'Bicycle',
    recordedWeight: '12 g',
    isCorrect: false,
    fixedWeight: '12 kg',
    fixOptions: ['120 g', '12 g', '12 kg'], // correct at index 2
    reason: '12 g is only two coins. A real bicycle weighs about 12 kg.',
    roomZone: 'Porch',
    isBonus: true,
  },
  {
    id: 'spoon',
    num: 10,
    name: 'Steel Spoon',
    recordedWeight: '25 g',
    isCorrect: true,
    fixedWeight: '25 g',
    reason: 'A single spoon is very light — around 25 g.',
    roomZone: 'Kitchen',
    isBonus: true,
  },
];

export const Page1: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic } = useAppContext();

  const [stage, setStage] = useState<Page1Stage>('intro');
  const [warmupUnit, setWarmupUnit] = useState<'g' | 'kg'>('g');
  const [introVisited, setIntroVisited] = useState<boolean>(false);
  const [warmupVisited, setWarmupVisited] = useState<boolean>(false);

  // Strict 1-by-1 play state with preserved per-item picks
  const [itemIdx, setItemIdx] = useState<number>(0);
  const [verifiedItems, setVerifiedItems] = useState<Record<number, boolean>>({});
  const [verdictByItem, setVerdictByItem] = useState<Record<number, 'right' | 'wrong' | null>>({});
  const [fixByItem, setFixByItem] = useState<Record<number, string | null>>({});
  const [pendingVerdict, setPendingVerdict] = useState<'right' | 'wrong' | null>(null);
  const [needsFix, setNeedsFix] = useState<boolean>(false);
  const [pendingFix, setPendingFix] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState<boolean>(false);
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

  const currentItem = HOUSE_ITEMS[itemIdx];

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: 'Intro: Check! Check!',
      isDone: introVisited,
    },
    {
      key: 'warmup',
      label: 2,
      title: 'Warmup: Grams vs Kilograms',
      isDone: warmupVisited,
    },
    ...HOUSE_ITEMS.map((item, idx) => ({
      key: item.id,
      label: idx + 3,
      title: item.isBonus ? `Bonus ${item.num - 7}: ${item.name}` : `Check! Check! ${item.num}: ${item.name}`,
      isBonus: item.isBonus,
      isDone: Boolean(verifiedItems[idx]),
    })),
  ];

  const resetAllItems = () => {
    setItemIdx(0);
    setVerifiedItems({});
    setVerdictByItem({});
    setFixByItem({});
    setPendingVerdict(null);
    setNeedsFix(false);
    setPendingFix(null);
    setIsVerified(false);
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentItem = () => {
    setPendingVerdict(null);
    setNeedsFix(false);
    setPendingFix(null);
    setIsVerified(false);
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);
    setVerdictByItem((prev) => {
      const next = { ...prev };
      delete next[itemIdx];
      return next;
    });
    setFixByItem((prev) => {
      const next = { ...prev };
      delete next[itemIdx];
      return next;
    });
    setVerifiedItems((prev) => {
      if (!prev[itemIdx]) return prev;
      const next = { ...prev };
      delete next[itemIdx];
      return next;
    });
  };

  const jumpToSlide = (slideIdx: number) => {
    setWrongMsg('');
    setShowClue(false);
    setShowAnswer(false);

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }
    if (slideIdx === 1) {
      setIntroVisited(true);
      setStage('warmup');
      return;
    }

    setIntroVisited(true);
    setWarmupVisited(true);
    const nextItemIdx = Math.min(HOUSE_ITEMS.length - 1, slideIdx - 2);
    const item = HOUSE_ITEMS[nextItemIdx];
    const done = Boolean(verifiedItems[nextItemIdx]);
    setItemIdx(nextItemIdx);
    setIsVerified(done);
    if (done) {
      setPendingVerdict(item.isCorrect ? 'right' : 'wrong');
      setNeedsFix(false);
      setPendingFix(item.fixedWeight);
    } else {
      const savedVerdict = verdictByItem[nextItemIdx] ?? null;
      setPendingVerdict(savedVerdict);
      setNeedsFix(savedVerdict === 'wrong' && !item.isCorrect);
      setPendingFix(fixByItem[nextItemIdx] ?? null);
    }
    setStage('play');
  };

  useEffect(() => {
    if (revealAnswers && stage === 'play') {
      setNeedsFix(false);
      setPendingVerdict(currentItem.isCorrect ? 'right' : 'wrong');
      setPendingFix(currentItem.fixedWeight);
      setIsVerified(true);
      setVerifiedItems((prev) => ({ ...prev, [itemIdx]: true }));
      setWrongMsg('');
      setShowClue(false);
      setShowAnswer(true);
    }
  }, [revealAnswers, stage, currentItem, itemIdx]);

  useEffect(() => {
    if (stage === 'complete') {
      markCompleted('page-1');
    }
  }, [stage, markCompleted]);

  const handleCheck = () => {
    if (isVerified) {
      if (itemIdx < HOUSE_ITEMS.length - 1) {
        jumpToSlide(itemIdx + 3);
      } else {
        setStage('complete');
      }
      return;
    }

    if (!needsFix) {
      if (!pendingVerdict) return;
      const userSaysRight = pendingVerdict === 'right';
      if (userSaysRight === currentItem.isCorrect) {
        setWrongMsg('');
        if (currentItem.isCorrect) {
          setIsVerified(true);
          setVerifiedItems((prev) => ({ ...prev, [itemIdx]: true }));
          wonAtRef.current = Date.now();
        } else {
          setNeedsFix(true);
        }
      } else {
        const article = /^[AEIOU]/i.test(currentItem.name) ? 'an' : 'a';
        setWrongMsg(
          `Think about lifting ${article} ${currentItem.name} in real life — does ${currentItem.recordedWeight} sound realistic or is the unit mixed up?`
        );
      }
    } else {
      if (!pendingFix) return;
      if (pendingFix === currentItem.fixedWeight) {
        setWrongMsg('');
        setIsVerified(true);
        setVerifiedItems((prev) => ({ ...prev, [itemIdx]: true }));
        wonAtRef.current = Date.now();
      } else {
        setWrongMsg('Grams (g) are for tiny, light items. Heavy objects need kilograms (kg).');
      }
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'warmup') jumpToSlide(2);
      else if (stage === 'play' && isVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        if (itemIdx < HOUSE_ITEMS.length - 1) jumpToSlide(itemIdx + 3);
        else setStage('complete');
      } else if (stage === 'complete') {
        nextTopic();
      }
    },
    () => {
      if (stage === 'complete') jumpToSlide(HOUSE_ITEMS.length + 1);
      else if (stage === 'play') {
        if (itemIdx > 0) jumpToSlide(itemIdx + 1);
        else jumpToSlide(1);
      } else if (stage === 'warmup') {
        jumpToSlide(0);
      }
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
                    section="Check! Check!"
                    point="Intro"
                    detail="Weight & Capacity"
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
                      setWarmupVisited(false);
                      setWarmupUnit('g');
                      resetAllItems();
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
                  Weight &amp; Capacity: <span className="text-blue-600">Check! Check!</span>
                </>
              }
              description={
                <>
                  Anu weighed household objects and wrote them in her notebook. Help her spot where light{' '}
                  <strong className="text-slate-900">grams (g)</strong> got mixed up with heavy{' '}
                  <strong className="text-slate-900">kilograms (kg)</strong>.
                </>
              }
              ctaLabel="Start Exploring"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'warmup' && (
          <motion.div
            key="warmup"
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
                    section="Check! Check!"
                    point="Warmup"
                    detail="Grams vs Kilograms"
                  />
                }
                slides={allSlides}
                activeIndex={1}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => setWarmupUnit('g')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Compare 1 g and 1 kg against a 100 g apple
              </h2>
            </div>

            {/* Open Center 3D Stage */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <Balance3D mode="warmup" warmupRight={warmupUnit} />
              </div>

              <div className="w-full lg:w-[480px] shrink-0 flex flex-col gap-6" data-no-tap="true">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setWarmupUnit('g')}
                    className={`px-4 py-3.5 rounded-xl border-2 text-lg sm:text-xl font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      warmupUnit === 'g'
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    1 g Paperclip
                  </button>
                  <button
                    type="button"
                    onClick={() => setWarmupUnit('kg')}
                    className={`px-4 py-3.5 rounded-xl border-2 text-lg sm:text-xl font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      warmupUnit === 'kg'
                        ? 'bg-blue-50 border-blue-600 text-blue-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                    }`}
                  >
                    1 kg Sack (1,000 g)
                  </button>
                </div>

                <div>
                  <div className="text-lg sm:text-xl font-semibold text-blue-700 mb-1.5">
                    {warmupUnit === 'g' ? 'Gram (g) · For Light Things' : 'Kilogram (kg) · For Heavy Things'}
                  </div>
                  <h3 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-2.5 leading-tight">
                    {warmupUnit === 'g'
                      ? '1 gram ≈ 1 metal paperclip'
                      : '1 kilogram = 1,000 grams'}
                  </h3>
                  <p className="text-xl text-slate-600 leading-relaxed">
                    {warmupUnit === 'g'
                      ? 'A 100 g apple easily drops below a 1 g paperclip. Pencils, spoons, and small bottles use g.'
                      : 'A 1 kg sack equals 1,000 paperclips and pulls the scale way down. Furniture and big sacks use kg.'}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-200 text-xl text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900">Quick rule:</span> If you cannot lift an item easily in one hand, measure it in{' '}
                  <strong className="text-slate-900">kg</strong>.
                </div>
              </div>
            </div>

            {/* Bottom Action Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <span className="text-lg sm:text-xl font-medium text-slate-600">
                Ready to check Anu&apos;s notebook one object at a time?
              </span>
              <ActionButton size="md" onClick={() => jumpToSlide(2)}>
                Check Anu&apos;s List
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'play' && (
          <motion.div
            key="play"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Clean Top Header */}
            <div className="shrink-0 flex flex-col gap-2">
              <LessonTopBar
                left={
                  <PdfStageLabel
                    section="Check! Check!"
                    point={currentItem.isBonus ? undefined : String(currentItem.num)}
                    isBonus={currentItem.isBonus}
                    bonusNumber={currentItem.isBonus ? currentItem.num - 7 : undefined}
                    detail={currentItem.roomZone}
                  />
                }
                slides={allSlides}
                activeIndex={itemIdx + 2}
                onSelectSlide={jumpToSlide}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => setShowClue((c) => !c)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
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
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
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

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Check! Check! Anu wrote <span className="text-blue-600 whitespace-nowrap">{currentItem.recordedWeight}</span> for{' '}
                {/^[AEIOU]/i.test(currentItem.name) ? 'an' : 'a'} {currentItem.name}. Does it make sense?
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-base" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: Imagine lifting a {currentItem.name} — is it light like paperclips (<strong>g</strong>) or heavy like furniture (<strong>kg</strong>)?
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentItem.fixedWeight}</strong> ({currentItem.isCorrect ? 'Looks Right' : 'Wrong Unit'})
                  </div>
                )}
              </div>
            )}

            {/* Open Center Visual Stage */}
            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-2">
              <div className="flex-1 w-full h-full min-h-0 relative">
                <RoomProp3D propId={currentItem.id} />
              </div>

              <div className="w-full lg:w-[440px] shrink-0 flex flex-col gap-5" data-no-tap="true">
                <div className="pb-4 border-b border-slate-200 flex items-baseline justify-between gap-4">
                  <div>
                    <div className="text-base sm:text-lg font-medium text-slate-500">Anu&apos;s notebook says</div>
                    <div className="text-3xl sm:text-4xl font-bold text-slate-900 mt-1">{currentItem.name}</div>
                  </div>
                  <div className="text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {currentItem.recordedWeight}
                  </div>
                </div>

                {!needsFix && !isVerified && (
                  <div className="flex flex-col gap-3.5">
                    <div className="text-lg sm:text-xl font-semibold text-slate-800">
                      Step 1: Is Anu&apos;s unit right or wrong?
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { key: 'right' as const, label: 'Looks Right' },
                        { key: 'wrong' as const, label: 'Wrong Unit' },
                      ].map((opt) => {
                        const selected = pendingVerdict === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => {
                              setPendingVerdict(opt.key);
                              setVerdictByItem((prev) => ({ ...prev, [itemIdx]: opt.key }));
                              setWrongMsg('');
                            }}
                            className={`py-4 px-5 rounded-xl border-2 text-lg sm:text-xl font-bold transition-colors cursor-pointer ${
                              selected
                                ? 'bg-blue-50 border-blue-600 text-blue-950'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-slate-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {needsFix && !isVerified && currentItem.fixOptions && (
                  <div className="flex flex-col gap-3.5">
                    <div className="text-lg sm:text-xl font-semibold text-blue-800">
                      Good catch! Pick the sensible weight for {currentItem.name}:
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {currentItem.fixOptions.map((opt) => {
                        const selected = pendingFix === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setPendingFix(opt);
                              setFixByItem((prev) => ({ ...prev, [itemIdx]: opt }));
                              setWrongMsg('');
                            }}
                            className={`py-4 px-3 rounded-xl border-2 text-xl font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                              selected
                                ? 'bg-blue-50 border-blue-600 text-blue-950'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-slate-50'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {isVerified && (
                  <div className="py-4 px-5 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-xl mb-1.5">
                      <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />
                      <span>Verified: {currentItem.fixedWeight}</span>
                    </div>
                    <p className="text-base sm:text-lg text-emerald-900 leading-relaxed">
                      {currentItem.reason}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Action Dock */}
            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {wrongMsg && !isVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{wrongMsg}</span>
                  </div>
                ) : isVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>
                      {itemIdx < HOUSE_ITEMS.length - 1
                        ? 'Nice work! Ready for the next item.'
                        : 'All 10 items checked!'}
                    </span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {needsFix
                      ? 'Select the right weight above, then click Check.'
                      : 'Choose Looks Right or Wrong Unit, then click Check.'}
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                onClick={handleCheck}
                disabled={
                  !isVerified &&
                  ((!needsFix && !pendingVerdict) || (needsFix && !pendingFix))
                }
              >
                {isVerified
                  ? itemIdx < HOUSE_ITEMS.length - 1
                    ? 'Next Item'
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
              Anu&apos;s Notebook <span className="text-emerald-600">Checked!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              Heavy items like the almirah, sofa, and refrigerator use <strong>kg</strong>; light items use <strong>g</strong>.
            </p>

            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-2 sm:grid-cols-4 divide-x divide-y divide-slate-200 mb-7 text-left overflow-hidden">
              {HOUSE_ITEMS.slice(0, 7).map((item) => (
                <div key={item.id} className="p-3.5">
                  <div className="text-base font-semibold text-slate-900">{item.name}</div>
                  <div className="text-base font-bold mt-1 tabular-nums whitespace-nowrap">
                    {!item.isCorrect && (
                      <span className="line-through text-rose-500 mr-2">{item.recordedWeight}</span>
                    )}
                    <span className="text-emerald-700">{item.fixedWeight}</span>
                  </div>
                </div>
              ))}
              <div className="p-3.5 bg-slate-50 flex flex-col justify-center">
                <div className="text-base font-semibold text-slate-900">Key Rule</div>
                <div className="text-base text-slate-600 mt-0.5">
                  Light = <strong>g</strong> · Heavy = <strong>kg</strong>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllItems();
                  setWarmupUnit('g');
                  setStage('play');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Read Dial Scales
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
