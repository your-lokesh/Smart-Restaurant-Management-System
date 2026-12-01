import React from 'react';

interface VegNonVegBadgeProps {
  isVeg: boolean;
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

export const VegNonVegBadge: React.FC<VegNonVegBadgeProps> = ({
  isVeg,
  size = 'sm',
  showLabel = false,
}) => {
  const boxSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const dotSize = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';

  return (
    <div className="inline-flex items-center gap-1.5" title={isVeg ? 'Vegetarian Dish' : 'Non-Vegetarian Dish'}>
      <div
        className={`flex items-center justify-center rounded-[4px] border ${boxSize} ${
          isVeg
            ? 'border-emerald-500 bg-emerald-950/40'
            : 'border-rose-600 bg-rose-950/40'
        }`}
      >
        <span
          className={`rounded-full ${dotSize} ${
            isVeg ? 'bg-emerald-500 shadow-[0_0_6px_#10b981]' : 'bg-rose-600 shadow-[0_0_6px_#e11d48]'
          }`}
        />
      </div>
      {showLabel && (
        <span
          className={`text-[11px] font-mono font-bold tracking-wider uppercase ${
            isVeg ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </div>
  );
};
