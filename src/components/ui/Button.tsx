import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'gold' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#58CC02] text-white border-2 border-[#46A302] shadow-[0_4px_0_#46A302] hover:brightness-105 active:translate-y-[3px] active:shadow-none',
  secondary:
    'bg-[#1CB0F6] text-white border-2 border-[#1188C4] shadow-[0_4px_0_#1188C4] hover:brightness-105 active:translate-y-[3px] active:shadow-none',
  outline:
    'bg-white text-slate-700 border-2 border-[#E5E7EB] shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50 active:translate-y-[2px] active:shadow-none',
  danger:
    'bg-[#FF4B4B] text-white border-2 border-[#D32F2F] shadow-[0_4px_0_#D32F2F] hover:brightness-105 active:translate-y-[3px] active:shadow-none',
  gold:
    'bg-[#FFC800] text-amber-950 border-2 border-[#D99B00] shadow-[0_4px_0_#D99B00] hover:brightness-105 active:translate-y-[3px] active:shadow-none',
  ghost:
    'bg-transparent text-slate-600 border-2 border-transparent hover:bg-slate-100 active:bg-slate-200',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3.5 py-1.5 text-xs tracking-wide rounded-xl',
  md: 'min-h-11 px-5 py-2.5 text-sm tracking-wide rounded-2xl',
  lg: 'min-h-13 px-7 py-3 text-base tracking-wide rounded-2xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center gap-2 font-display font-extrabold uppercase transition-[transform,filter] duration-150 cursor-pointer select-none whitespace-nowrap',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1CB0F6]/40',
        isDisabled
          ? 'bg-slate-200 text-slate-400 border-2 border-slate-200 shadow-none cursor-not-allowed translate-y-0 hover:brightness-100'
          : VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};
