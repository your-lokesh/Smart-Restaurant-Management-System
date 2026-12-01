import React, { useState } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { VegNonVegBadge } from './VegNonVegBadge';

interface DeleteFoodModalProps {
  isOpen: boolean;
  item: MenuItem | null;
  onClose: () => void;
  onConfirmDelete: (id: string) => Promise<void>;
}

export const DeleteFoodModal: React.FC<DeleteFoodModalProps> = ({
  isOpen,
  item,
  onClose,
  onConfirmDelete,
}) => {
  if (!isOpen || !item) return null;

  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDelete = async () => {
    setIsDeleting(true);
    setErrorMessage(null);
    try {
      await onConfirmDelete(item.id);
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete dish.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161f] border border-[#272a39] w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
          <div className="flex items-center gap-2 text-rose-400">
            <Trash2 className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Remove Dish from Menu</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#202330]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-300">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mt-4 text-xs text-neutral-300 space-y-3">
          <p>
            Are you sure you want to permanently delete this culinary item from the active restaurant menu?
          </p>

          <div className="p-3 rounded-xl bg-[#0e1015] border border-[#1f222e] flex items-center gap-3">
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-12 h-12 rounded-xl object-cover border border-[#262939] shrink-0"
              />
            )}
            <div className="truncate">
              <div className="flex items-center gap-1.5">
                <VegNonVegBadge isVeg={item.isVeg} size="sm" />
                <span className="font-bold text-white truncate">{item.name}</span>
              </div>
              <p className="text-[11px] text-neutral-400 font-mono mt-0.5">
                ₹{item.price.toLocaleString('en-IN')} • {item.category?.name}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-[#222533]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#1e212d] hover:bg-[#282c3c] text-neutral-300 text-xs font-semibold transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition disabled:opacity-50 shadow-lg"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isDeleting ? 'Deleting...' : 'Delete Dish'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
