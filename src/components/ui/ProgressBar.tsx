import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  heightClass?: string;
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  color = '#58CC02',
  heightClass = 'h-4',
  label,
}) => {
  const pct = Math.min(100, Math.max(0, Math.round((value / Math.max(1, max)) * 100)));

  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? 'Progress'}
      className={`w-full ${heightClass} rounded-full bg-slate-200 overflow-hidden`}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out relative"
        style={{ width: `${pct}%`, backgroundColor: color }}
      >
        {pct > 8 && (
          <div className="absolute top-1 left-2 right-2 h-1 rounded-full bg-white/30" />
        )}
      </div>
    </div>
  );
};
