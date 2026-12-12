import React from 'react';

interface BadgeProps {
  tone?: 'green' | 'blue' | 'orange' | 'gold' | 'red' | 'purple' | 'slate';
  children: React.ReactNode;
  className?: string;
}

const TONE_MAP: Record<NonNullable<BadgeProps['tone']>, string> = {
  green: 'bg-[#E8F9D9] text-[#2E7D00] border-[#B8EC8E]',
  blue: 'bg-[#E6F7FF] text-[#0B69A3] border-[#99DEFF]',
  orange: 'bg-amber-50 text-amber-800 border-amber-200',
  gold: 'bg-yellow-50 text-yellow-900 border-yellow-300',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  purple: 'bg-purple-50 text-purple-800 border-purple-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
};

export const Badge: React.FC<BadgeProps> = ({ tone = 'slate', children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${TONE_MAP[tone]} ${className}`}
  >
    {children}
  </span>
);
