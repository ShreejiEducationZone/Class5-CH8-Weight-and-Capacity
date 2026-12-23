import React, { useEffect, useRef } from 'react';

export interface SlideNavItem {
  key: string | number;
  label?: string | number;
  title?: string;
  isBonus?: boolean;
  isDone?: boolean;
}

interface SlideNavProps {
  items: SlideNavItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  allBonus?: boolean;
}

export const SlideNav: React.FC<SlideNavProps> = ({
  items,
  activeIndex,
  onSelect,
  allBonus = false,
}) => {
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeBtnRef.current?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'smooth',
    });
  }, [activeIndex]);

  if (items.length <= 1) return null;

  return (
    <div
      className="flex items-center flex-wrap xl:flex-nowrap justify-start xl:justify-end gap-1 xl:overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Jump to slide"
      data-no-tap="true"
    >
      {allBonus && (
        <span className="text-xs sm:text-sm font-semibold text-amber-700 mr-0.5 shrink-0">
          Bonus
        </span>
      )}
      {items.map((item, idx) => {
        const isCurrent = idx === activeIndex;
        const isDone = Boolean(item.isDone);
        const showBonusDivider =
          !allBonus && item.isBonus && (idx === 0 || !items[idx - 1]?.isBonus);
        const showAfterBonusDivider =
          !allBonus && !item.isBonus && idx > 0 && Boolean(items[idx - 1]?.isBonus);

        return (
          <React.Fragment key={item.key}>
            {showBonusDivider && (
              <div className="flex items-center gap-1 pl-0.5 shrink-0">
                <span className="w-px h-4 bg-slate-200" />
                <span className="text-xs sm:text-sm font-semibold text-amber-700">
                  Bonus
                </span>
              </div>
            )}
            {showAfterBonusDivider && (
              <span className="w-px h-4 bg-slate-200 mx-0.5 shrink-0" />
            )}
            <button
              ref={isCurrent ? activeBtnRef : null}
              type="button"
              onClick={() => onSelect(idx)}
              title={item.title || `Slide ${idx + 1}`}
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs sm:text-[13px] font-semibold tabular-nums transition-colors cursor-pointer shrink-0 ${
                isCurrent
                  ? 'bg-blue-600 text-white border border-blue-600'
                  : isDone
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200/70'
                  : item.isBonus || allBonus
                  ? 'bg-amber-50/70 text-amber-800 border border-amber-200 hover:bg-amber-100/80 hover:border-amber-300'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              {item.label ?? idx + 1}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
};

interface PdfStageLabelProps {
  section: string;
  point?: string;
  isBonus?: boolean;
  bonusNumber?: number;
  detail?: string;
  slideIndex?: number;
  slideTotal?: number;
}

export const PdfStageLabel: React.FC<PdfStageLabelProps> = ({
  section,
  point,
  isBonus = false,
  bonusNumber,
  detail,
}) => {
  return (
    <div className="flex items-center gap-2 min-w-0 max-w-full text-sm sm:text-base font-semibold text-slate-700 tabular-nums">
      <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-600 text-white text-xs sm:text-sm font-bold tracking-tight shrink-0 whitespace-nowrap">
        {section}
        {point ? ` · ${point}` : ''}
      </span>
      {isBonus && (
        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-xs sm:text-sm font-bold shrink-0 whitespace-nowrap">
          {bonusNumber !== undefined ? `Bonus ${bonusNumber}` : 'Bonus'}
        </span>
      )}
      {detail && (
        <>
          <span className="text-slate-300 shrink-0">·</span>
          <span
            className="text-slate-800 font-semibold truncate min-w-0"
            title={detail}
          >
            {detail}
          </span>
        </>
      )}
    </div>
  );
};

interface LessonTopBarProps {
  left: React.ReactNode;
  slides: SlideNavItem[];
  activeIndex: number;
  onSelectSlide: (index: number) => void;
  allBonus?: boolean;
  actions: React.ReactNode;
}

export const LessonTopBar: React.FC<LessonTopBarProps> = ({
  left,
  slides,
  activeIndex,
  onSelectSlide,
  allBonus = false,
  actions,
}) => {
  return (
    <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-3 gap-y-2 w-full">
      <div className="order-1 min-w-0 flex-1 xl:flex-initial xl:shrink">
        {left}
      </div>

      {slides.length > 1 && (
        <div
          className="order-3 xl:order-2 w-full xl:w-auto xl:ml-auto xl:min-w-0 xl:shrink flex items-center justify-start xl:justify-end"
          data-no-tap="true"
        >
          <SlideNav
            items={slides}
            activeIndex={activeIndex}
            onSelect={onSelectSlide}
            allBonus={allBonus}
          />
        </div>
      )}

      <div
        className="order-2 xl:order-3 ml-auto xl:ml-0 flex items-center gap-2 shrink-0"
        data-no-tap="true"
      >
        {slides.length > 1 && (
          <span className="w-px h-5 bg-slate-200 hidden xl:inline-block" />
        )}
        {actions}
      </div>
    </div>
  );
};
