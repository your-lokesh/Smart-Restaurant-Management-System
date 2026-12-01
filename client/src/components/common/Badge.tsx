import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'orange' | 'green' | 'amber' | 'blue' | 'neutral' | 'danger';
  size?: 'xs' | 'sm' | 'md';
  dot?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'orange',
  size = 'sm',
  dot = false,
  className = '',
}) => {
  const variantStyles = {
    orange: 'bg-[#ff620018] text-[#ff771f] border-[#ff620038]',
    green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    amber: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    blue: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
    neutral: 'bg-neutral-800/80 text-neutral-300 border-neutral-700',
    danger: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
  };

  const dotStyles = {
    orange: 'bg-[#ff6200]',
    green: 'bg-emerald-400',
    amber: 'bg-amber-400',
    blue: 'bg-sky-400',
    neutral: 'bg-neutral-400',
    danger: 'bg-rose-400',
  };

  const sizeStyles = {
    xs: 'px-1.5 py-0.5 text-[10px]',
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border tracking-wide uppercase ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotStyles[variant]} animate-pulse`} />}
      {children}
    </span>
  );
};
