import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  changePercentage: number;
  periodLabel?: string;
  icon: React.ElementType;
  subValue?: string;
  subLabel?: string;
  badgeText?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  changePercentage,
  periodLabel = 'vs previous period',
  icon: Icon,
  subValue,
  subLabel,
  badgeText,
}) => {
  const isPositive = changePercentage >= 0;

  return (
    <div className="relative group p-5 rounded-2xl bg-[#12141c] border border-[#202330] hover:border-[#ff6200]/40 transition-all duration-300 shadow-card-dark overflow-hidden">
      {/* Background ambient orange flare on hover */}
      <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 rounded-full bg-[#ff6200]/5 group-hover:bg-[#ff6200]/10 blur-xl transition-all pointer-events-none" />

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-neutral-400">
              {title}
            </span>
            {badgeText && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#1b1e2a] text-[#ff8533] border border-[#2b2f42]">
                {badgeText}
              </span>
            )}
          </div>
          <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-sans">
            {value}
          </h3>
        </div>

        <div className="w-11 h-11 rounded-xl bg-[#191b26] border border-[#272b3c] flex items-center justify-center text-[#ff6200] group-hover:scale-105 group-hover:border-[#ff6200]/50 transition shadow-inner">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#1b1e29] flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded-md font-mono text-[11px] ${
              isPositive
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
            }`}
          >
            {isPositive ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
            {Math.abs(changePercentage)}%
          </span>
          <span className="text-neutral-400 font-normal">{periodLabel}</span>
        </div>

        {subValue && (
          <div className="text-right">
            <span className="text-xs font-bold text-neutral-200">{subValue}</span>
            {subLabel && <span className="text-[10px] text-neutral-400 block">{subLabel}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
