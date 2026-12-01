import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Flame } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { CartItem } from '../../types/customer';
import { VegNonVegBadge } from '../menu/VegNonVegBadge';

interface CustomerItemCustomizerModalProps {
  isOpen: boolean;
  item: MenuItem | null;
  existingCartItem?: CartItem | null;
  onClose: () => void;
  onSave: (item: MenuItem, quantity: number, spiceLevel: string, specialNotes: string) => void;
}

const SPICE_OPTIONS = [
  { label: 'Mild', icon: '🍃', desc: 'Delicate & aromatic' },
  { label: 'Medium', icon: '🌶️', desc: 'Standard chef prep' },
  { label: 'Spicy', icon: '🔥', desc: 'Bold kick' },
  { label: 'Extra Hot', icon: '💥', desc: 'High heat' },
];

export const CustomerItemCustomizerModal: React.FC<CustomerItemCustomizerModalProps> = ({
  isOpen,
  item,
  existingCartItem,
  onClose,
  onSave,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState('Medium');
  const [specialNotes, setSpecialNotes] = useState('');

  useEffect(() => {
    if (existingCartItem) {
      setQuantity(existingCartItem.quantity);
      setSpiceLevel(existingCartItem.spiceLevel || 'Medium');
      setSpecialNotes(existingCartItem.specialNotes || '');
    } else {
      setQuantity(1);
      setSpiceLevel('Medium');
      setSpecialNotes('');
    }
  }, [existingCartItem, item, isOpen]);

  if (!isOpen || !item) return null;

  const itemTotal = item.price * quantity;

  const handleSave = () => {
    onSave(item, quantity, spiceLevel, specialNotes);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#12141c] border border-[#232737] w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#1f2231]">
          <div className="flex items-center gap-2.5">
            <VegNonVegBadge isVeg={item.isVeg} size="sm" />
            <div>
              <h3 className="text-base font-bold text-white">{item.name}</h3>
              <p className="text-xs font-mono font-bold text-[#ff6200]">₹{item.price}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1f2231] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dish image if available */}
        {item.imageUrl && (
          <div className="my-3.5 h-36 rounded-xl overflow-hidden bg-[#0a0b0f] border border-[#1f2231]">
            <img
              src={item.imageUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <p className="text-xs text-neutral-400 leading-relaxed mb-4">
          {item.description}
        </p>

        {/* Spice Level Preference */}
        <div className="space-y-2 mb-4">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#ff6200]" />
            <span>Spice Preference</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {SPICE_OPTIONS.map((opt) => {
              const isSelected = spiceLevel === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSpiceLevel(opt.label)}
                  className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 ${
                    isSelected
                      ? 'bg-[#ff6200]/15 border-[#ff6200] text-white shadow-glow-orange-sm'
                      : 'bg-[#181a24] border-[#252837] text-neutral-400 hover:text-white hover:border-[#34384c]'
                  }`}
                >
                  <span className="text-base">{opt.icon}</span>
                  <div>
                    <p className="text-xs font-bold leading-none">{opt.label}</p>
                    <p className="text-[10px] text-neutral-500 mt-0.5">{opt.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Special Instructions */}
        <div className="space-y-1.5 mb-5">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-300">
            Special Preparation Notes
          </label>
          <input
            type="text"
            placeholder="e.g. Less oil, extra crispy, no garlic/onion..."
            value={specialNotes}
            onChange={(e) => setSpecialNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b0c10] border border-[#232737] text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
          />
        </div>

        {/* Quantity and Add to Cart Button */}
        <div className="flex items-center gap-3 pt-3 border-t border-[#1f2231]">
          {/* Quantity Controls */}
          <div className="flex items-center rounded-xl bg-[#181a24] border border-[#252837] p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252837] transition"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold font-mono text-white">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-[#252837] transition"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#ff6200] hover:bg-[#e05600] transition flex items-center justify-between shadow-glow-orange"
          >
            <span>{existingCartItem ? 'Update Order Item' : 'Add to Cart'}</span>
            <span className="font-mono text-sm font-black">₹{itemTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
