import React from 'react';
import { Flame, ArrowUpRight } from 'lucide-react';
import { PopularDish } from '../../types/restaurant';

interface PopularDishesProps {
  dishes: PopularDish[];
}

export const PopularDishes: React.FC<PopularDishesProps> = ({ dishes }) => {
  const maxRevenue = Math.max(...dishes.map((d) => d.revenue));

  return (
    <div className="p-6 rounded-2xl bg-[#12141c] border border-[#202330] shadow-card-dark">
      <div className="flex items-center justify-between pb-4 border-b border-[#1b1e29]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#ff6200]" />
              Signature Dishes & Velocity
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#ff620018] text-[#ff8533] border border-[#ff620030]">
              TOP SELLERS
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Highest volume menu items ordered today
          </p>
        </div>
      </div>

      <div className="space-y-4 mt-5">
        {dishes.map((dish, index) => {
          const percentage = Math.round((dish.revenue / maxRevenue) * 100);

          return (
            <div key={dish.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-md bg-[#191c26] text-neutral-400 font-mono text-[11px] font-bold flex items-center justify-center border border-[#262a3b]">
                    0{index + 1}
                  </span>
                  <div>
                    <span className="font-semibold text-white">{dish.name}</span>
                    <span className="text-[10px] text-neutral-400 ml-2 font-mono">
                      {dish.category}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-white">${dish.revenue.toLocaleString()}</span>
                  <span className="text-[10px] text-neutral-400 block font-mono">
                    {dish.orderCount} orders
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-[#1e212d] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#cc4e00] to-[#ff6200] rounded-full transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 pt-3 border-t border-[#1b1e29] flex items-center justify-between text-xs text-neutral-400">
        <span>Recipe margin analytics</span>
        <button
          onClick={() => alert('Detailed Menu Engineering report is scheduled for Version 2.2')}
          className="text-[#ff8533] hover:text-[#ff6200] font-medium flex items-center gap-1 transition"
        >
          View Full Menu Matrix
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
