import React, { useLayoutEffect, useRef, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Page1 } from '../topics/Page1';
import { Page2 } from '../topics/Page2';
import { Page3 } from '../topics/Page3';
import { Page4 } from '../topics/Page4';
import { Page5 } from '../topics/Page5';
import { Page6 } from '../topics/Page6';
import { Page7 } from '../topics/Page7';
import { Page8 } from '../topics/Page8';
import { Page9 } from '../topics/Page9';
import { Page10 } from '../topics/Page10';
import { Page11 } from '../topics/Page11';
import { Page12 } from '../topics/Page12';
import { Page13 } from '../topics/Page13';
import { Page14 } from '../topics/Page14';
import { Page15 } from '../topics/Page15';
import { Page16 } from '../topics/Page16';
import { Page17 } from '../topics/Page17';
import { Page18 } from '../topics/Page18';
import { Page19 } from '../topics/Page19';
import { Page20 } from '../topics/Page20';
import { Page21 } from '../topics/Page21';
import { Page22 } from '../topics/Page22';
import { MascotCompanion } from '../mascot/MascotCompanion';

const MIN_NATIVE_W = 1240;
const MIN_NATIVE_H = 700;
const BASE_STAGE_W = 1280;
const BASE_STAGE_H = 740;
const MAX_STAGE_W = 1680;
const MAX_STAGE_H = 920;

export const ContentArea: React.FC = () => {
  const { currentTopicId } = useAppContext();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => {
    if (typeof window === 'undefined') return { w: 1384, h: 856 };
    const isMd = window.innerWidth >= 768;
    return {
      w: Math.max(240, window.innerWidth - (isMd ? 56 : 0)),
      h: Math.max(240, window.innerHeight - (isMd ? 44 : 92)),
    };
  });

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        setViewport((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const isNativeDesktop = viewport.w >= MIN_NATIVE_W && viewport.h >= MIN_NATIVE_H;
  const scale = isNativeDesktop
    ? 1
    : Math.min(viewport.w / BASE_STAGE_W, viewport.h / BASE_STAGE_H);
  const stageW = isNativeDesktop
    ? viewport.w
    : Math.min(MAX_STAGE_W, Math.max(BASE_STAGE_W, Math.round(viewport.w / scale)));
  const stageH = isNativeDesktop
    ? viewport.h
    : Math.min(MAX_STAGE_H, Math.max(BASE_STAGE_H, Math.round(viewport.h / scale)));

  const renderTopic = () => {
    switch (currentTopicId) {
      case 'page-22':
        return <Page22 />;
      case 'page-21':
        return <Page21 />;
      case 'page-20':
        return <Page20 />;
      case 'page-19':
        return <Page19 />;
      case 'page-18':
        return <Page18 />;
      case 'page-17':
        return <Page17 />;
      case 'page-16':
        return <Page16 />;
      case 'page-15':
        return <Page15 />;
      case 'page-14':
        return <Page14 />;
      case 'page-13':
        return <Page13 />;
      case 'page-12':
        return <Page12 />;
      case 'page-11':
        return <Page11 />;
      case 'page-10':
        return <Page10 />;
      case 'page-9':
        return <Page9 />;
      case 'page-8':
        return <Page8 />;
      case 'page-7':
        return <Page7 />;
      case 'page-6':
        return <Page6 />;
      case 'page-5':
        return <Page5 />;
      case 'page-4':
        return <Page4 />;
      case 'page-3':
        return <Page3 />;
      case 'page-2':
        return <Page2 />;
      case 'page-1':
      default:
        return <Page1 />;
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex-1 min-h-0 bg-transparent relative overflow-hidden flex ${
        isNativeDesktop ? 'flex-col' : 'items-center justify-center'
      }`}
    >
      <div
        className={
          isNativeDesktop
            ? 'flex-1 min-h-0 relative flex flex-col'
            : 'relative shrink-0 overflow-hidden'
        }
        style={isNativeDesktop ? undefined : { width: stageW * scale, height: stageH * scale }}
      >
        <div
          className={
            isNativeDesktop
              ? 'desktop-stage w-full h-full flex flex-col'
              : 'desktop-stage origin-top-left flex flex-col'
          }
          style={
            isNativeDesktop
              ? undefined
              : {
                  width: stageW,
                  height: stageH,
                  transform: `scale(${scale})`,
                }
          }
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTopicId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-full h-full flex flex-col"
            >
              {renderTopic()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <MascotCompanion />
    </div>
  );
};

