import React from 'react';
import { Link } from 'react-router-dom';
import { KrikoMascot } from '../mascot/KrikoMascot';

interface KrillingoLogoProps {
  to?: string;
  size?: 'sm' | 'md';
}

export const KrillingoLogo: React.FC<KrillingoLogoProps> = ({ to = '/', size = 'md' }) => {
  const iconSize = size === 'sm' ? 32 : 40;
  const textClass = size === 'sm' ? 'text-xl' : 'text-2xl';

  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1CB0F6]/40"
    >
      <div className="rounded-xl bg-[#58CC02]/12 p-1 border border-[#58CC02]/30">
        <KrikoMascot size={iconSize} mood="happy" decorative />
      </div>
      <span className={`font-display ${textClass} font-black tracking-tight text-[#58CC02]`}>
        krillingo
      </span>
    </Link>
  );
};
