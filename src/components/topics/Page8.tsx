import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Crown,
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

type Page8Stage = 'intro' | 'q5' | 'heavy' | 'king' | 'complete';

interface MgCompare {
  id: string;
  label: string;
  leftText: string;
  rightText: string;
  leftMg: number;
  rightMg: number;
  answer: '<' | '=' | '>';
  explain: string;
}

const Q5_PAIRS: MgCompare[] = [
  { id: 'a', label: 'a', leftText: '20 g', rightText: '200 mg', leftMg: 20000, rightMg: 200, answer: '>', explain: '20 g = 20,000 mg, which is 100 times heavier than 200 mg.' },
  { id: 'b', label: 'b', leftText: '16 g 50 mg', rightText: '50 g 16 mg', leftMg: 16050, rightMg: 50016, answer: '<', explain: '16 g is less than 50 g, so 16,050 mg < 50,016 mg.' },
  { id: 'c', label: 'c', leftText: '2,010 mg', rightText: '2 g 100 mg', leftMg: 2010, rightMg: 2100, answer: '<', explain: '2 g 100 mg = 2,100 mg, which is greater than 2,010 mg.' },
  { id: 'd', label: 'd', leftText: '9,000 mg', rightText: '90 g', leftMg: 9000, rightMg: 90000, answer: '<', explain: '9,000 mg = 9 g, which is much less than 90 g (90,000 mg).' },
  { id: 'e', label: 'e', leftText: '5,000 g', rightText: '7,500 g', leftMg: 5000, rightMg: 7500, answer: '<', explain: 'Both are in grams: 5,000 g < 7,500 g.' },
  { id: 'f', label: 'f', leftText: '800 mg + 88 mg', rightText: '880 mg + 8 mg', leftMg: 888, rightMg: 888, answer: '=', explain: '800 + 88 = 888 mg and 880 + 8 = 888 mg — both sides are equal.' },
];

const ElephantSvg: React.FC = () => (
  <svg viewBox="0 0 64 48" width="68" height="50" className="shrink-0">
    <ellipse cx="30" cy="25" rx="17" ry="13" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
    <circle cx="45" cy="21" r="9" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
    <path d="M53 23 Q58 29 54 34" stroke="#475569" strokeWidth="4" fill="none" strokeLinecap="round" />
    <ellipse cx="39" cy="20" rx="5" ry="7" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
    <rect x="18" y="34" width="6" height="10" rx="2" fill="#64748B" />
    <rect x="33" y="34" width="6" height="10" rx="2" fill="#64748B" />
    <circle cx="48" cy="19" r="1.5" fill="#0F172A" />
  </svg>
);

const WhaleSvg: React.FC = () => (
  <svg viewBox="0 0 76 48" width="84" height="52" className="shrink-0">
    <path
      d="M14 28 C14 14 34 10 52 14 C62 16 68 23 68 29 C68 35 56 37 38 37 C22 37 14 34 14 28 Z"
      fill="#2563EB"
      stroke="#1E3A8A"
      strokeWidth="2"
    />
    <path d="M14 28 L5 20 L8 28 L4 35 Z" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M26 37 Q44 37 58 32 Q42 30 26 37 Z" fill="#DBEAFE" />
    <circle cx="57" cy="24" r="1.8" fill="#FFFFFF" />
  </svg>
);

export const Page8: React.FC = () => {
  const { setMascotVisible, stopTimer } = useMascot();
  const { revealAnswers, markCompleted, nextTopic, prevTopic } = useAppContext();

  const [stage, setStage] = useState<Page8Stage>('intro');
  const [introVisited, setIntroVisited] = useState<boolean>(false);

  // Stage 1: Q5 1-by-1
  const [q5Idx, setQ5Idx] = useState<number>(0);
  const [q5Done, setQ5Done] = useState<Record<number, boolean>>({});
  const [q5SignByIdx, setQ5SignByIdx] = useState<Record<number, '<' | '=' | '>' | null>>({});
  const [pendingSign, setPendingSign] = useState<'<' | '=' | '>' | null>(null);
  const [q5Verified, setQ5Verified] = useState<boolean>(false);
  const [q5Wrong, setQ5Wrong] = useState<string>('');
  const [showMgLens, setShowMgLens] = useState<boolean>(false);

  // Stage 2: Heavy Weights 1-by-1 (0: Whale, 1: 7a, 2: 7b, 3: 7c)
  const [heavyStep, setHeavyStep] = useState<0 | 1 | 2 | 3>(0);
  const [heavyDone, setHeavyDone] = useState<Record<number, boolean>>({});
  const [whaleMultiplier, setWhaleMultiplier] = useState<number>(1);
  const [pendingWhale, setPendingWhale] = useState<string | null>(null);
  const [pendingQ7aQ, setPendingQ7aQ] = useState<string | null>(null);
  const [pendingQ7aT, setPendingQ7aT] = useState<string | null>(null);
  const [pendingSingleByStep, setPendingSingleByStep] = useState<Record<number, string | null>>({});
  const [pendingSingle, setPendingSingle] = useState<string | null>(null);
  const [heavyVerified, setHeavyVerified] = useState<boolean>(false);
  const [heavyWrong, setHeavyWrong] = useState<string>('');

  // Stage 3: King's Weight 1-by-1 (0: 800->80, 1: 780->78, 2: gain=2)
  const [kingStep, setKingStep] = useState<0 | 1 | 2>(0);
  const [kingDone, setKingDone] = useState<Record<number, boolean>>({});
  const [kingPickByStep, setKingPickByStep] = useState<Record<number, string | null>>({});
  const [pendingKing, setPendingKing] = useState<string | null>(null);
  const [kingVerified, setKingVerified] = useState<boolean>(false);
  const [kingWrong, setKingWrong] = useState<string>('');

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

  const currentQ5 = Q5_PAIRS[q5Idx];

  const allSlides = [
    {
      key: 'intro',
      label: 1,
      title: 'Intro: Tiny mg to Whales & Kings',
      isDone: introVisited,
    },
    ...Q5_PAIRS.map((p, idx) => ({
      key: p.id,
      label: idx + 2,
      title: `Let Us Find · Q5 (${p.label})`,
      isDone: Boolean(q5Done[idx]),
    })),
    { key: 'q6', label: Q5_PAIRS.length + 2, title: 'Q6 · Blue Whale', isDone: Boolean(heavyDone[0]) },
    { key: 'q7a', label: Q5_PAIRS.length + 3, title: 'Q7 (a) · Quintals & Tonnes', isDone: Boolean(heavyDone[1]) },
    { key: 'q7b', label: Q5_PAIRS.length + 4, title: 'Q7 (b) · Quintals', isDone: Boolean(heavyDone[2]) },
    { key: 'q7c', label: Q5_PAIRS.length + 5, title: 'Q7 (c) · Tonnes to kg', isDone: Boolean(heavyDone[3]) },
    { key: 'ka', label: Q5_PAIRS.length + 6, title: "King's Weight · Part (a)", isDone: Boolean(kingDone[0]) },
    { key: 'kb', label: Q5_PAIRS.length + 7, title: "King's Weight · Part (b)", isDone: Boolean(kingDone[1]) },
    { key: 'kc', label: Q5_PAIRS.length + 8, title: "King's Weight · Part (c)", isDone: Boolean(kingDone[2]) },
  ];

  const resetAllPage8 = () => {
    setQ5Idx(0);
    setQ5Done({});
    setQ5SignByIdx({});
    setPendingSign(null);
    setQ5Verified(false);
    setQ5Wrong('');
    setShowMgLens(false);
    setHeavyStep(0);
    setHeavyDone({});
    setWhaleMultiplier(1);
    setPendingWhale(null);
    setPendingQ7aQ(null);
    setPendingQ7aT(null);
    setPendingSingleByStep({});
    setPendingSingle(null);
    setHeavyVerified(false);
    setHeavyWrong('');
    setKingStep(0);
    setKingDone({});
    setKingPickByStep({});
    setPendingKing(null);
    setKingVerified(false);
    setKingWrong('');
    setShowClue(false);
    setShowAnswer(false);
  };

  const resetCurrentQ5 = () => {
    setPendingSign(null);
    setQ5SignByIdx((p) => {
      const next = { ...p };
      delete next[q5Idx];
      return next;
    });
    setQ5Verified(false);
    setQ5Wrong('');
    setShowClue(false);
    setShowAnswer(false);
    setQ5Done((p) => {
      if (!p[q5Idx]) return p;
      const next = { ...p };
      delete next[q5Idx];
      return next;
    });
  };

  const resetCurrentHeavy = () => {
    if (heavyStep === 0) {
      setWhaleMultiplier(1);
      setPendingWhale(null);
    } else if (heavyStep === 1) {
      setPendingQ7aQ(null);
      setPendingQ7aT(null);
    } else {
      setPendingSingle(null);
      setPendingSingleByStep((p) => {
        const next = { ...p };
        delete next[heavyStep];
        return next;
      });
    }
    setHeavyVerified(false);
    setHeavyWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setHeavyDone((p) => {
      if (!p[heavyStep]) return p;
      const next = { ...p };
      delete next[heavyStep];
      return next;
    });
  };

  const resetCurrentKing = () => {
    setPendingKing(null);
    setKingPickByStep((p) => {
      const next = { ...p };
      delete next[kingStep];
      return next;
    });
    setKingVerified(false);
    setKingWrong('');
    setShowClue(false);
    setShowAnswer(false);
    setKingDone((p) => {
      if (!p[kingStep]) return p;
      const next = { ...p };
      delete next[kingStep];
      return next;
    });
  };

  const jumpToSlide = (slideIdx: number) => {
    setShowClue(false);
    setShowAnswer(false);
    setQ5Wrong('');
    setHeavyWrong('');
    setKingWrong('');

    if (slideIdx <= 0) {
      setStage('intro');
      return;
    }

    setIntroVisited(true);

    if (slideIdx <= Q5_PAIRS.length) {
      const nextQ5Idx = slideIdx - 1;
      const pair = Q5_PAIRS[nextQ5Idx];
      const done = Boolean(q5Done[nextQ5Idx]);
      setQ5Idx(nextQ5Idx);
      setQ5Verified(done);
      setPendingSign(done ? pair.answer : (q5SignByIdx[nextQ5Idx] ?? null));
      setStage('q5');
      return;
    }

    if (slideIdx <= Q5_PAIRS.length + 4) {
      const nextHeavy = (slideIdx - Q5_PAIRS.length - 1) as 0 | 1 | 2 | 3;
      const done = Boolean(heavyDone[nextHeavy]);
      setHeavyStep(nextHeavy);
      setHeavyVerified(done);
      if (nextHeavy === 0 && done) {
        setWhaleMultiplier(40);
        setPendingWhale('2,00,000 kg');
      } else if (nextHeavy === 1 && done) {
        setPendingQ7aQ('50');
        setPendingQ7aT('5');
      } else if (nextHeavy === 2 || nextHeavy === 3) {
        setPendingSingle(done ? (nextHeavy === 2 ? '90' : '8,000') : (pendingSingleByStep[nextHeavy] ?? null));
      }
      setStage('heavy');
      return;
    }

    const nextKing = Math.min(2, slideIdx - Q5_PAIRS.length - 5) as 0 | 1 | 2;
    const done = Boolean(kingDone[nextKing]);
    const ans = nextKing === 0 ? '80 kg' : nextKing === 1 ? '78 kg' : '2 kg';
    setKingStep(nextKing);
    setKingVerified(done);
    setPendingKing(done ? ans : (kingPickByStep[nextKing] ?? null));
    setStage('king');
  };

  useEffect(() => {
    if (!revealAnswers) return;
    setShowAnswer(true);
    if (stage === 'q5') {
      setPendingSign(currentQ5.answer);
      setQ5Verified(true);
      setQ5Done((p) => ({ ...p, [q5Idx]: true }));
      setQ5Wrong('');
    } else if (stage === 'heavy') {
      if (heavyStep === 0) {
        setWhaleMultiplier(40);
        setPendingWhale('2,00,000 kg');
      } else if (heavyStep === 1) {
        setPendingQ7aQ('50');
        setPendingQ7aT('5');
      } else if (heavyStep === 2) {
        setPendingSingle('90');
      } else {
        setPendingSingle('8,000');
      }
      setHeavyVerified(true);
      setHeavyDone((p) => ({ ...p, [heavyStep]: true }));
      setHeavyWrong('');
    } else if (stage === 'king') {
      setPendingKing(kingStep === 0 ? '80 kg' : kingStep === 1 ? '78 kg' : '2 kg');
      setKingVerified(true);
      setKingDone((p) => ({ ...p, [kingStep]: true }));
      setKingWrong('');
    }
  }, [revealAnswers, stage, currentQ5, q5Idx, heavyStep, kingStep]);

  useEffect(() => {
    if (stage === 'complete') markCompleted('page-8');
  }, [stage, markCompleted]);

  const handleQ5Action = () => {
    if (q5Verified) {
      jumpToSlide(q5Idx + 2);
      return;
    }
    if (!pendingSign) return;
    if (pendingSign === currentQ5.answer) {
      setQ5Wrong('');
      setQ5Verified(true);
      setQ5Done((p) => ({ ...p, [q5Idx]: true }));
      wonAtRef.current = Date.now();
    } else {
      setQ5Wrong(
        'Convert both sides to the same unit (1 g = 1,000 mg) or turn on "Show Same Unit" before comparing.'
      );
    }
  };

  const handleHeavyAction = () => {
    if (heavyVerified) {
      jumpToSlide(Q5_PAIRS.length + 2 + heavyStep);
      return;
    }
    if (heavyStep === 0) {
      if (!pendingWhale) return;
      if (pendingWhale === '2,00,000 kg') {
        setHeavyWrong('');
        setHeavyVerified(true);
        setHeavyDone((p) => ({ ...p, [0]: true }));
        wonAtRef.current = Date.now();
      } else {
        setHeavyWrong('Multiply 5,000 × 40 (5 × 4, then keep all four zeros).');
      }
    } else if (heavyStep === 1) {
      if (!pendingQ7aQ || !pendingQ7aT) return;
      if (pendingQ7aQ === '50' && pendingQ7aT === '5') {
        setHeavyWrong('');
        setHeavyVerified(true);
        setHeavyDone((p) => ({ ...p, [1]: true }));
        wonAtRef.current = Date.now();
      } else {
        setHeavyWrong('Remember: 100 kg = 1 quintal (divide by 100) and 1,000 kg = 1 tonne (divide by 1,000).');
      }
    } else if (heavyStep === 2) {
      if (!pendingSingle) return;
      if (pendingSingle === '90') {
        setHeavyWrong('');
        setHeavyVerified(true);
        setHeavyDone((p) => ({ ...p, [2]: true }));
        wonAtRef.current = Date.now();
      } else {
        setHeavyWrong('Every 100 kg makes 1 quintal — divide 9,000 by 100.');
      }
    } else {
      if (!pendingSingle) return;
      if (pendingSingle === '8,000') {
        setHeavyWrong('');
        setHeavyVerified(true);
        setHeavyDone((p) => ({ ...p, [3]: true }));
        wonAtRef.current = Date.now();
      } else {
        setHeavyWrong('Every 1 tonne equals 1,000 kg — multiply 8 by 1,000.');
      }
    }
  };

  const handleKingAction = () => {
    if (kingVerified) {
      if (kingStep < 2) jumpToSlide(Q5_PAIRS.length + 6 + kingStep);
      else setStage('complete');
      return;
    }
    if (!pendingKing) return;
    const expected = kingStep === 0 ? '80 kg' : kingStep === 1 ? '78 kg' : '2 kg';
    if (pendingKing === expected) {
      setKingWrong('');
      setKingVerified(true);
      setKingDone((p) => ({ ...p, [kingStep]: true }));
      wonAtRef.current = Date.now();
    } else {
      setKingWrong(
        kingStep === 0
          ? 'The wheat is 10 times his weight — divide 800 kg by 10.'
          : kingStep === 1
          ? 'The wheat is 10 times his weight — divide 780 kg by 10.'
          : 'Subtract last year’s weight from this year’s weight to find how much he gained.'
      );
    }
  };

  const handleRootTap = useDoubleTapHandler(
    () => {
      if (stage === 'intro') jumpToSlide(1);
      else if (stage === 'q5' && q5Verified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleQ5Action();
      } else if (stage === 'heavy' && heavyVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleHeavyAction();
      } else if (stage === 'king' && kingVerified) {
        if (Date.now() - wonAtRef.current < 800) return;
        handleKingAction();
      } else if (stage === 'complete') nextTopic();
    },
    () => {
      if (stage === 'complete') jumpToSlide(allSlides.length - 1);
      else if (stage === 'king') jumpToSlide(Q5_PAIRS.length + 4 + kingStep);
      else if (stage === 'heavy') jumpToSlide(Q5_PAIRS.length + heavyStep);
      else if (stage === 'q5') jumpToSlide(q5Idx);
      else if (stage === 'intro') prevTopic();
    }
  );

  const heavyMeta = [
    {
      tag: 'Q6 · Blue Whale',
      title: 'An adult elephant weighs about 5,000 kg. A Blue Whale is 40 times heavier — what is its weight?',
      clue: 'Multiply 5,000 × 40: first do 5 × 4, then keep all four zeros.',
      ans: '2,00,000 kg',
    },
    {
      tag: 'Q7 (a) · Quintals & Tonnes',
      title: 'Convert 5,000 kg into quintals and tonnes',
      clue: '100 kg = 1 quintal (divide by 100), and 1,000 kg = 1 tonne (divide by 1,000).',
      ans: '50 quintals = 5 tonnes',
    },
    {
      tag: 'Q7 (b) · Quintals',
      title: '9,000 kg equals how many quintals?',
      clue: 'Every 100 kg makes 1 quintal. Divide 9,000 by 100.',
      ans: '90 quintals',
    },
    {
      tag: 'Q7 (c) · Tonnes to Kilograms',
      title: 'How many kilograms make 8 tonnes?',
      clue: '1 tonne = 1,000 kg, so multiply 8 by 1,000.',
      ans: '8,000 kg',
    },
  ][heavyStep];

  const kingMeta = [
    {
      tag: "King's Weight · Part (a)",
      title: 'This birthday the king donates 800 kg of wheat (10× his weight). What is his weight?',
      clue: 'Since Wheat = 10 × King, divide 800 kg by 10.',
      ans: '80 kg',
      wheatText: '800 kg Wheat',
      options: ['8 kg', '80 kg', '8,000 kg', '70 kg'], // index 1
    },
    {
      tag: "King's Weight · Part (b)",
      title: 'Last year he donated 780 kg of wheat. What was his weight last year?',
      clue: 'Divide 780 kg by 10.',
      ans: '78 kg',
      wheatText: '780 kg Wheat',
      options: ['70 kg', '87 kg', '78 kg', '7,800 kg'], // index 2
    },
    {
      tag: "King's Weight · Part (c)",
      title:
        kingDone[0] && kingDone[1]
          ? 'How much weight did the king gain from last year (78 kg) to this year (80 kg)?'
          : 'How much weight did the king gain from last year to this year?',
      clue: 'Find the difference between this year’s weight and last year’s weight.',
      ans: '2 kg',
      wheatText: kingDone[0] && kingDone[1] ? '80 kg vs 78 kg' : 'Last year vs This year',
      options: ['20 kg', '10 kg', '2 kg', '12 kg'], // index 2
    },
  ][kingStep];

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
                left={<PdfStageLabel section="Let Us Find" point="Intro" detail="mg, Quintals & Tonnes" />}
                slides={allSlides}
                activeIndex={0}
                onSelectSlide={jumpToSlide}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      setIntroVisited(false);
                      resetAllPage8();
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
                  From Tiny <span className="text-blue-600">mg</span> to{' '}
                  <span className="text-emerald-600">Whales &amp; Kings</span>
                </>
              }
              description={
                <>
                  Compare milligrams, unlock <strong className="text-slate-900">Quintals &amp; Tonnes</strong>, scale up a Blue Whale, and solve the King&apos;s royal grain balance one step at a time.
                </>
              }
              ctaLabel="Start Q5 Comparisons"
              onStart={() => jumpToSlide(1)}
            />
          </motion.div>
        )}

        {stage === 'q5' && (
          <motion.div
            key={`q5-${q5Idx}`}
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
                    point={`Q5 (${currentQ5.label})`}
                  />
                }
                slides={allSlides}
                activeIndex={1 + q5Idx}
                onSelectSlide={jumpToSlide}
                actions={
                  <>
                    <button
                      type="button"
                      onClick={() => setShowMgLens((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border cursor-pointer transition-colors whitespace-nowrap ${
                        showMgLens
                          ? 'bg-blue-50 border-blue-300 text-blue-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Scale size={15} />
                      <span>{showMgLens ? 'Hide mg Lens' : 'Show Same Unit'}</span>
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
                      onClick={resetCurrentQ5}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
                Compare {currentQ5.leftText} and {currentQ5.rightText}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: 1 g = 1,000 mg. Convert grams into mg so both sides match.
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{currentQ5.leftText} {currentQ5.answer} {currentQ5.rightText}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col justify-center items-center gap-8 py-4 max-w-3xl mx-auto w-full" data-no-tap="true">
              <div className="flex items-center justify-center gap-5 sm:gap-8 w-full flex-wrap">
                <div className="text-center">
                  <div className="px-7 py-5 rounded-2xl bg-white border border-slate-200 text-3xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {currentQ5.leftText}
                  </div>
                  {(showMgLens || q5Verified) && (
                    <div className="text-sm font-semibold text-blue-700 mt-1.5 tabular-nums">
                      = {currentQ5.leftMg.toLocaleString()} {currentQ5.id === 'e' ? 'g' : 'mg'}
                    </div>
                  )}
                </div>

                <div
                  className={`w-20 h-20 rounded-2xl border-2 flex items-center justify-center text-4xl font-bold ${
                    q5Verified
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                      : pendingSign
                      ? 'bg-blue-50 border-blue-600 text-blue-800'
                      : 'bg-slate-50 border-slate-300 text-slate-400'
                  }`}
                >
                  {pendingSign || '?'}
                </div>

                <div className="text-center">
                  <div className="px-7 py-5 rounded-2xl bg-white border border-slate-200 text-3xl font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    {currentQ5.rightText}
                  </div>
                  {(showMgLens || q5Verified) && (
                    <div className="text-sm font-semibold text-blue-700 mt-1.5 tabular-nums">
                      = {currentQ5.rightMg.toLocaleString()} {currentQ5.id === 'e' ? 'g' : 'mg'}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 w-full max-w-md">
                {(['<', '=', '>'] as const).map((sign) => {
                  const selected = pendingSign === sign;
                  const verifiedRight = q5Verified && sign === currentQ5.answer;
                  const wrongPick = !q5Verified && !!q5Wrong && selected;
                  return (
                    <button
                      key={sign}
                      type="button"
                      disabled={q5Verified}
                      onClick={() => {
                        setPendingSign(sign);
                        setQ5SignByIdx((p) => ({ ...p, [q5Idx]: sign }));
                        setQ5Wrong('');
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
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {q5Wrong && !q5Verified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{q5Wrong}</span>
                  </div>
                ) : q5Verified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>{currentQ5.explain}</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Pick &lt;, =, or &gt;, then click Check.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={!q5Verified && !pendingSign} onClick={handleQ5Action}>
                {q5Verified
                  ? q5Idx < Q5_PAIRS.length - 1
                    ? 'Next Pair'
                    : 'Quintals, Tonnes & Whale'
                  : 'Check'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'heavy' && (
          <motion.div
            key={`heavy-${heavyStep}`}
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
                    section="Did You Know?"
                    point={heavyMeta.tag}
                    detail="100 kg = 1 quintal · 1,000 kg = 1 tonne"
                  />
                }
                slides={allSlides}
                activeIndex={1 + Q5_PAIRS.length + heavyStep}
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
                      onClick={resetCurrentHeavy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-slate-900 tracking-tight leading-snug">
                {heavyMeta.title}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {heavyMeta.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{heavyMeta.ans}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col justify-center gap-8 py-4 max-w-4xl mx-auto w-full" data-no-tap="true">
              {heavyStep === 0 && (
                <>
                  <div className="flex items-center justify-around gap-6 pb-6 border-b border-slate-200">
                    <div className="flex flex-col items-center">
                      <ElephantSvg />
                      <div className="text-lg font-bold text-slate-900 tabular-nums mt-1">5,000 kg</div>
                      <div className="text-sm sm:text-base text-slate-500">1 Elephant</div>
                    </div>

                    <div className="flex-1 max-w-xs flex flex-col items-center gap-2">
                      <div className="text-2xl font-bold text-blue-700 tabular-nums">
                        × {whaleMultiplier} ={' '}
                        {whaleMultiplier > 5 && !heavyVerified
                          ? '? kg'
                          : `${(5000 * whaleMultiplier).toLocaleString('en-IN')} kg`}
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={40}
                        value={whaleMultiplier}
                        onChange={(e) => setWhaleMultiplier(Number(e.target.value))}
                        className="w-full accent-blue-600 cursor-pointer"
                        aria-label="Elephant weight multiplier"
                      />
                    </div>

                    <div className="flex flex-col items-center">
                      <WhaleSvg />
                      <div className="text-lg font-bold text-blue-700 tabular-nums mt-1">
                        {heavyVerified ? '2,00,000 kg' : pendingWhale || '? kg'}
                      </div>
                      <div className="text-sm sm:text-base text-slate-500">Blue Whale (40×)</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {['20,000 kg', '2,00,000 kg', '45,000 kg', '2,000 kg'].map((opt) => {
                      const selected = pendingWhale === opt;
                      const verifiedRight = heavyVerified && opt === '2,00,000 kg';
                      const wrongPick = !heavyVerified && !!heavyWrong && selected;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={heavyVerified}
                          onClick={() => {
                            setPendingWhale(opt);
                            setHeavyWrong('');
                          }}
                          className={`py-4 px-4 rounded-xl border-2 text-lg font-bold tabular-nums transition-colors cursor-pointer ${
                            verifiedRight
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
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

              {heavyStep === 1 && (
                <div className="flex flex-col gap-8">
                  <div className="text-center text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums pb-6 border-b border-slate-200">
                    5,000 kg ={' '}
                    <span className={heavyVerified ? 'text-emerald-700' : 'text-blue-700'}>
                      {pendingQ7aQ || '___'}
                    </span>{' '}
                    quintals ={' '}
                    <span className={heavyVerified ? 'text-emerald-700' : 'text-blue-700'}>
                      {pendingQ7aT || '___'}
                    </span>{' '}
                    tonnes
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div>
                      <div className="text-base font-semibold text-slate-700 mb-3">
                        Quintals (100 kg each):
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {['5', '50', '500'].map((v) => {
                          const selected = pendingQ7aQ === v;
                          const right = heavyVerified && v === '50';
                          return (
                            <button
                              key={v}
                              type="button"
                              disabled={heavyVerified}
                              onClick={() => {
                                setPendingQ7aQ(v);
                                setHeavyWrong('');
                              }}
                              className={`py-3.5 rounded-xl border-2 text-xl font-bold tabular-nums cursor-pointer transition-colors ${
                                right
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300'
                              }`}
                            >
                              {v}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="text-base font-semibold text-slate-700 mb-3">
                        Tonnes (1,000 kg each):
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {['50', '5', '500'].map((v) => {
                          const selected = pendingQ7aT === v;
                          const right = heavyVerified && v === '5';
                          return (
                            <button
                              key={v}
                              type="button"
                              disabled={heavyVerified}
                              onClick={() => {
                                setPendingQ7aT(v);
                                setHeavyWrong('');
                              }}
                              className={`py-3.5 rounded-xl border-2 text-xl font-bold tabular-nums cursor-pointer transition-colors ${
                                right
                                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                  : selected
                                  ? 'bg-blue-50 border-blue-600 text-blue-950'
                                  : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300'
                              }`}
                            >
                              {v}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {(heavyStep === 2 || heavyStep === 3) && (
                <div className="flex flex-col items-center gap-8">
                  <div className="text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums text-center">
                    {heavyStep === 2 ? (
                      <>
                        9,000 kg ={' '}
                        <span className={heavyVerified ? 'text-emerald-700' : 'text-blue-700'}>
                          {pendingSingle || '___'}
                        </span>{' '}
                        quintals
                      </>
                    ) : (
                      <>
                        <span className={heavyVerified ? 'text-emerald-700' : 'text-blue-700'}>
                          {pendingSingle || '_____'}
                        </span>{' '}
                        kg = 8 tonnes
                      </>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-4 w-full max-w-xl">
                    {(heavyStep === 2 ? ['9', '90', '900'] : ['800', '8,000', '80,000']).map((v) => {
                      const expected = heavyStep === 2 ? '90' : '8,000';
                      const selected = pendingSingle === v;
                      const right = heavyVerified && v === expected;
                      const wrongPick = !heavyVerified && !!heavyWrong && selected;
                      return (
                        <button
                          key={v}
                          type="button"
                          disabled={heavyVerified}
                          onClick={() => {
                            setPendingSingle(v);
                            setPendingSingleByStep((p) => ({ ...p, [heavyStep]: v }));
                            setHeavyWrong('');
                          }}
                          className={`py-4 rounded-xl border-2 text-2xl font-bold tabular-nums cursor-pointer transition-colors ${
                            right
                              ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                              : wrongPick
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : selected
                              ? 'bg-blue-50 border-blue-600 text-blue-950'
                              : 'bg-white border-slate-200 text-slate-900 hover:border-blue-300 hover:bg-slate-50'
                          }`}
                        >
                          {v}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {heavyWrong && !heavyVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{heavyWrong}</span>
                  </div>
                ) : heavyVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {heavyMeta.ans}.</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    {heavyStep === 0
                      ? 'Slide to ×40, then select the Blue Whale weight and click Check.'
                      : 'Select your answer above, then click Check.'}
                  </span>
                )}
              </div>

              <ActionButton
                size="md"
                disabled={
                  !heavyVerified &&
                  ((heavyStep === 0 && !pendingWhale) ||
                    (heavyStep === 1 && (!pendingQ7aQ || !pendingQ7aT)) ||
                    ((heavyStep === 2 || heavyStep === 3) && !pendingSingle))
                }
                onClick={handleHeavyAction}
              >
                {heavyVerified
                  ? heavyStep < 3
                    ? 'Next Question'
                    : "King's Weight"
                  : 'Check'}
              </ActionButton>
            </div>
          </motion.div>
        )}

        {stage === 'king' && (
          <motion.div
            key={`king-${kingStep}`}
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
                    section="King's Weight"
                    point={`Part (${kingStep === 0 ? 'a' : kingStep === 1 ? 'b' : 'c'})`}
                  />
                }
                slides={allSlides}
                activeIndex={1 + Q5_PAIRS.length + 4 + kingStep}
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
                      onClick={resetCurrentKing}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>Reset</span>
                    </button>
                  </>
                }
              />

              <h2 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-slate-900 tracking-tight leading-snug">
                {kingMeta.title}
              </h2>
            </div>

            {(showClue || showAnswer) && (
              <div className="shrink-0 mt-2 flex flex-wrap gap-3 text-sm" data-no-tap="true">
                {showClue && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                    Clue: {kingMeta.clue}
                  </div>
                )}
                {showAnswer && (
                  <div className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-900 border border-blue-200">
                    Answer: <strong>{kingMeta.ans}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-8 py-4 max-w-5xl mx-auto w-full" data-no-tap="true">
              {/* Royal Balance Graphic */}
              <div className="flex-1 flex flex-col items-center justify-center">
                <svg viewBox="0 0 300 215" className="w-full max-w-[310px]">
                  <rect x="142" y="25" width="16" height="162" rx="4" fill="#92400E" />
                  <rect x="95" y="182" width="110" height="14" rx="6" fill="#78350F" />
                  <line x1="40" y1="45" x2="260" y2="45" stroke="#B45309" strokeWidth="8" strokeLinecap="round" />
                  <line x1="55" y1="45" x2="35" y2="118" stroke="#D97706" strokeWidth="2" />
                  <line x1="55" y1="45" x2="75" y2="118" stroke="#D97706" strokeWidth="2" />
                  <path d="M22 118 Q55 136 88 118 Z" fill="#F59E0B" />
                  <path d="M38 110 L42 90 L50 100 L55 86 L60 100 L68 90 L72 110 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
                  <text x="55" y="156" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E293B">
                    {kingStep === 2 ? 'Gain = ' : 'King = '}
                    {kingVerified ? kingMeta.ans : pendingKing || '? kg'}
                  </text>
                  <line x1="245" y1="45" x2="225" y2="118" stroke="#D97706" strokeWidth="2" />
                  <line x1="245" y1="45" x2="265" y2="118" stroke="#D97706" strokeWidth="2" />
                  <path d="M212 118 Q245 136 278 118 Z" fill="#F59E0B" />
                  <rect x="223" y="88" width="44" height="30" rx="5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" />
                  <text x="245" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#78350F">
                    10×
                  </text>
                  <text x="245" y="156" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400E">
                    {kingMeta.wheatText}
                  </text>
                </svg>
                <div className="flex items-center gap-2 text-sm text-slate-600 mt-1">
                  <Crown size={16} className="text-amber-500 shrink-0" />
                  <span>Wheat = 10 × King → divide wheat weight by 10.</span>
                </div>
              </div>

              {/* Choice Cards */}
              <div className="w-full lg:w-[400px] shrink-0 grid grid-cols-2 gap-3.5">
                {kingMeta.options.map((opt) => {
                  const selected = pendingKing === opt;
                  const verifiedRight = kingVerified && opt === kingMeta.ans;
                  const wrongPick = !kingVerified && !!kingWrong && selected;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={kingVerified}
                      onClick={() => {
                        setPendingKing(opt);
                        setKingPickByStep((p) => ({ ...p, [kingStep]: opt }));
                        setKingWrong('');
                      }}
                      className={`py-5 px-4 rounded-2xl border-2 text-2xl font-bold tabular-nums cursor-pointer transition-colors ${
                        verifiedRight
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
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
            </div>

            <div className="shrink-0 pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {kingWrong && !kingVerified ? (
                  <div className="flex items-center gap-2.5 text-rose-700 text-lg sm:text-xl font-medium">
                    <XCircle size={24} className="shrink-0 text-rose-600" />
                    <span>{kingWrong}</span>
                  </div>
                ) : kingVerified ? (
                  <div className="flex items-center gap-2.5 text-emerald-700 text-lg sm:text-xl font-semibold">
                    <CheckCircle2 size={24} className="shrink-0" />
                    <span>Verified! {kingMeta.ans}.</span>
                  </div>
                ) : (
                  <span className="text-lg sm:text-xl font-medium text-slate-600">
                    Pick your answer above, then click Check.
                  </span>
                )}
              </div>

              <ActionButton size="md" disabled={!kingVerified && !pendingKing} onClick={handleKingAction}>
                {kingVerified ? (kingStep < 2 ? 'Next Step' : 'Finish') : 'Check'}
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
              Heavy Units &amp; Royal Scale <span className="text-emerald-600">Complete!</span>
            </h1>
            <p className="text-base text-slate-600 mb-6">
              You compared mg and g, scaled up to quintals and tonnes, and solved the King&apos;s grain puzzle.
            </p>
            <div className="w-full bg-white border border-slate-200 rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 mb-7 overflow-hidden">
              <div className="p-4">
                <div className="text-sm font-medium text-slate-500">Blue Whale (40×)</div>
                <div className="text-base font-bold text-emerald-700 mt-1 tabular-nums">2,00,000 kg</div>
              </div>
              <div className="p-4">
                <div className="text-sm font-medium text-slate-500">Quintal &amp; Tonne</div>
                <div className="text-base font-bold text-emerald-700 mt-1 tabular-nums">100 kg / 1,000 kg</div>
              </div>
              <div className="p-4">
                <div className="text-sm font-medium text-slate-500">King&apos;s Weight Gain</div>
                <div className="text-base font-bold text-emerald-700 mt-1 tabular-nums">80 − 78 = 2 kg</div>
              </div>
            </div>
            <div className="flex items-center gap-3" data-no-tap="true">
              <button
                type="button"
                onClick={() => {
                  resetAllPage8();
                  setIntroVisited(true);
                  setStage('q5');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>Play Again</span>
              </button>
              <ActionButton size="md" onClick={nextTopic}>
                Next: Tiny-to-Big &amp; Rathna&apos;s Addition
              </ActionButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
