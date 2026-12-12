import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  elevated?: boolean;
}

const PAD_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6 sm:p-8',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  elevated = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <div
      className={[
        'bg-white rounded-2xl border-2 border-[#E5E7EB]',
        elevated ? 'shadow-[0_4px_0_#E5E7EB]' : '',
        PAD_MAP[padding],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
};
