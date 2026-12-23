import React from 'react';
import { ArrowRight } from 'lucide-react';

export type ActionButtonSize = 'sm' | 'md' | 'lg';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  size?: ActionButtonSize;
}

const SIZE_CLASSES: Record<
  ActionButtonSize,
  { button: string; circle: string; iconSize: number }
> = {
  sm: {
    button: 'pl-4 pr-1.5 py-1.5 gap-2.5 text-sm',
    circle: 'w-7 h-7',
    iconSize: 15,
  },
  md: {
    button: 'pl-6 pr-2 py-2 gap-3.5 text-base sm:text-lg',
    circle: 'w-9 h-9 sm:w-10 sm:h-10',
    iconSize: 18,
  },
  lg: {
    button: 'pl-7 pr-2.5 py-2.5 gap-4 text-lg sm:text-xl',
    circle: 'w-10 h-10 sm:w-11 sm:h-11',
    iconSize: 20,
  },
};

export const ActionButton: React.FC<ActionButtonProps> = ({
  children,
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
  ...rest
}) => {
  const styles = SIZE_CLASSES[size];

  return (
    <button
      type={type}
      disabled={disabled}
      data-no-tap="true"
      className={`inline-flex items-center justify-between rounded-full font-semibold font-sans whitespace-nowrap shrink-0 transition-colors select-none ${
        styles.button
      } ${
        disabled
          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
          : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white cursor-pointer'
      } ${className}`}
      {...rest}
    >
      <span className="leading-none">{children}</span>
      <span
        className={`rounded-full flex items-center justify-center shrink-0 transition-colors ${
          styles.circle
        } ${disabled ? 'bg-white/75 text-slate-400' : 'bg-white text-blue-600'}`}
      >
        <ArrowRight size={styles.iconSize} strokeWidth={2.4} />
      </span>
    </button>
  );
};
