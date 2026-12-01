import React from 'react';
import { Clock, Edit2, Trash2, Flame } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { VegNonVegBadge } from './VegNonVegBadge';

interface FoodTableListProps {
  items: MenuItem[];
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onToggleAvailability: (item: MenuItem) => void;
  canEdit: boolean;
  canDelete: boolean;
}

export const FoodTableList: React.FC<FoodTableListProps> = ({
  items,
  onEdit,
  onDelete,
  onToggleAvailability,
  canEdit,
  canDelete,
}) => {
  const fallbackImage =
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

  return (
    <div className="p-6 rounded-2xl bg-[#12141c] border border-[#202330] shadow-card-dark overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#1b1e29] text-neutral-400 font-mono uppercase text-[10px] tracking-wider">
            <th className="pb-3 pl-2">Dish Item</th>
            <th className="pb-3">Category</th>
            <th className="pb-3">Dietary</th>
            <th className="pb-3">Prep Time</th>
            <th className="pb-3">Price (INR)</th>
            <th className="pb-3">Inventory Status</th>
            <th className="pb-3 pr-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#171922]">
          {items.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-8 text-center text-neutral-500 font-mono">
                No menu items found matching search or filter criteria.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="hover:bg-[#161823] transition-colors group">
                {/* Dish Item thumbnail + Name */}
                <td className="py-3 pl-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.imageUrl || fallbackImage}
                      alt={item.name}
                      className="w-11 h-11 rounded-xl object-cover border border-[#252837] shrink-0"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = fallbackImage;
                      }}
                    />
                    <div className="truncate max-w-[240px]">
                      <div className="flex items-center gap-1.5">
                        <VegNonVegBadge isVeg={item.isVeg} size="sm" />
                        <span className="font-bold text-white group-hover:text-[#ff771f] transition truncate">
                          {item.name}
                        </span>
                        {item.isSpicy && <Flame className="w-3 h-3 text-rose-500 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-neutral-400 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-3 font-mono text-neutral-300">
                  <span className="px-2 py-0.5 rounded bg-[#181a24] text-[11px] text-neutral-300 border border-[#262939]">
                    {item.category?.name}
                  </span>
                </td>

                {/* Dietary Tags */}
                <td className="py-3 font-mono text-[11px]">
                  <div className="flex items-center gap-1">
                    <span className={item.isVeg ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                      {item.isVeg ? 'Veg' : 'Non-Veg'}
                    </span>
                    {item.isVegan && (
                      <span className="text-[9px] px-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        Vegan
                      </span>
                    )}
                  </div>
                </td>

                {/* Prep Time */}
                <td className="py-3 font-mono text-neutral-300">
                  <div className="flex items-center gap-1 text-[11px]">
                    <Clock className="w-3 h-3 text-[#ff8533]" />
                    <span>{item.prepTimeMinutes}m</span>
                  </div>
                </td>

                {/* Price in INR */}
                <td className="py-3 font-mono font-bold text-white text-sm">
                  ₹{item.price.toLocaleString('en-IN')}
                </td>

                {/* Status Toggle Switch */}
                <td className="py-3">
                  {canEdit ? (
                    <button
                      onClick={() => onToggleAvailability(item)}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase transition ${
                        item.isAvailable
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                      title="Click to toggle stock status"
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${item.isAvailable ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      {item.isAvailable ? 'In Stock' : '86-ed'}
                    </button>
                  ) : (
                    <span
                      className={`text-[10px] font-mono font-bold uppercase ${
                        item.isAvailable ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {item.isAvailable ? 'In Stock' : 'Sold Out'}
                    </span>
                  )}
                </td>

                {/* Actions */}
                <td className="py-3 pr-2 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {canEdit && (
                      <button
                        onClick={() => onEdit(item)}
                        className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-white hover:bg-[#ff6200] transition"
                        title="Edit Dish"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {canDelete && (
                      <button
                        onClick={() => onDelete(item)}
                        className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-rose-400 hover:bg-rose-500/20 transition"
                        title="Delete Dish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
