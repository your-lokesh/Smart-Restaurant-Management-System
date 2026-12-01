import React from 'react';
import { Clock, Flame, Edit2, Trash2 } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { VegNonVegBadge } from './VegNonVegBadge';

interface FoodCardProps {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
  onToggleAvailability: (item: MenuItem) => void;
  canEdit: boolean;
  canDelete: boolean;
}

export const FoodCard: React.FC<FoodCardProps> = ({
  item,
  onEdit,
  onDelete,
  onToggleAvailability,
  canEdit,
  canDelete,
}) => {
  const fallbackImage =
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';

  return (
    <div
      className={`relative rounded-2xl bg-[#11131a] border transition-all duration-300 flex flex-col justify-between overflow-hidden group shadow-card-dark ${
        item.isAvailable
          ? 'border-[#222533] hover:border-[#ff6200]/50'
          : 'border-[#242735] opacity-75 grayscale-[20%]'
      }`}
    >
      {/* Food Photo Container */}
      <div className="relative h-44 w-full overflow-hidden bg-[#0c0d12]">
        <img
          src={item.imageUrl || fallbackImage}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src = fallbackImage;
          }}
        />

        {/* Top Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 z-10 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10 flex items-center gap-1.5 shadow-lg">
          <VegNonVegBadge isVeg={item.isVeg} size="sm" showLabel />
        </div>

        <div className="absolute top-2.5 right-2.5 z-10 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10 text-[10px] font-mono text-neutral-300 shadow-lg">
          {item.category?.name || 'Gourmet'}
        </div>

        {/* Availability Ribbon Overlay */}
        {!item.isAvailable && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center z-10">
            <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-mono font-bold tracking-wider uppercase">
              Sold Out (86-ed)
            </span>
          </div>
        )}

        {/* Prep Time Pill */}
        <div className="absolute bottom-2.5 left-2.5 z-10 bg-black/75 backdrop-blur-md px-2 py-0.5 rounded-md text-[10px] font-mono text-neutral-300 border border-white/10 flex items-center gap-1">
          <Clock className="w-3 h-3 text-[#ff8533]" />
          <span>{item.prepTimeMinutes} mins prep</span>
        </div>

        {/* Dietary Icons */}
        <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1">
          {item.isSpicy && (
            <span
              className="p-1 rounded-md bg-rose-950/80 border border-rose-600/40 text-rose-400"
              title="Spicy Dish"
            >
              <Flame className="w-3 h-3 fill-rose-500" />
            </span>
          )}
          {item.isVegan && (
            <span
              className="px-1.5 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-[10px] font-mono font-bold"
              title="100% Plant-Based Vegan"
            >
              VEGAN
            </span>
          )}
        </div>
      </div>

      {/* Dish Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-bold text-white group-hover:text-[#ff771f] transition-colors line-clamp-1">
              {item.name}
            </h3>
            <span className="text-base font-extrabold text-white font-mono tracking-tight shrink-0">
              ₹{item.price.toLocaleString('en-IN')}
            </span>
          </div>

          <p className="mt-2 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
            {item.description || 'Artisanal culinary preparation made with premium ingredients.'}
          </p>

          {item.allergens && (
            <p className="mt-2 text-[10px] text-neutral-500 font-mono">
              Contains: <span className="text-neutral-400">{item.allergens}</span>
            </p>
          )}
        </div>

        {/* Footer Actions: Availability Toggle & Edit/Delete */}
        <div className="mt-4 pt-3 border-t border-[#1c1f2b] flex items-center justify-between text-xs">
          {/* Availability Toggle Switch */}
          {canEdit ? (
            <button
              onClick={() => onToggleAvailability(item)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase transition ${
                item.isAvailable
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                  : 'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
              }`}
              title="Click to toggle stock status"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  item.isAvailable ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
              />
              <span>{item.isAvailable ? 'In Stock' : '86-ed'}</span>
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

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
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
        </div>
      </div>
    </div>
  );
};
