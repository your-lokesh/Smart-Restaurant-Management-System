import React, { useState } from 'react';
import { Trash2, AlertTriangle, X, ShieldAlert } from 'lucide-react';
import { RestaurantTable } from '../../types/table';

interface DeleteTableModalProps {
  isOpen: boolean;
  table: RestaurantTable | null;
  onClose: () => void;
  onConfirmDelete: (id: string) => Promise<void>;
}

export const DeleteTableModal: React.FC<DeleteTableModalProps> = ({
  isOpen,
  table,
  onClose,
  onConfirmDelete,
}) => {
  if (!isOpen || !table) return null;

  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasActiveOrder = !!table.activeOrderId || (table.status === 'OCCUPIED' && table.currentGuestCount > 0);

  const handleDelete = async () => {
    if (hasActiveOrder) {
      setErrorMessage(
        `Cannot delete Table #${table.tableNumber}: Table currently has an active order (${table.activeOrderId || 'Dine-In Session'}). Settle or transfer the order first.`
      );
      return;
    }

    setIsDeleting(true);
    setErrorMessage(null);
    try {
      await onConfirmDelete(table.id);
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to delete table.');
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
            <h3 className="text-base font-bold text-white">Delete Table #{table.tableNumber}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#202330]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {hasActiveOrder && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-200">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-300">Active Order Protection Enforced</p>
              <p className="mt-1 text-neutral-300">
                This table currently has an active order (<span className="font-mono text-white">{table.activeOrderId || 'Active Session'}</span>). To prevent loss of dining revenue and billing discrepancies, tables with live orders cannot be deleted.
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2 text-xs text-rose-300">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mt-4 text-xs text-neutral-300 space-y-2">
          <p>
            Are you sure you want to remove <span className="font-bold text-white">Table #{table.tableNumber} ({table.name})</span> from the restaurant layout?
          </p>
          <div className="p-3 rounded-xl bg-[#0e1015] border border-[#1f222e] text-[11px] space-y-1 font-mono">
            <div className="flex justify-between text-neutral-400">
              <span>Section:</span>
              <span className="text-white">{table.section}</span>
            </div>
            <div className="flex justify-between text-neutral-400">
              <span>Capacity:</span>
              <span className="text-white">{table.capacity} Guests</span>
            </div>
            <div className="flex justify-between text-neutral-400">
              <span>Status:</span>
              <span className="text-white">{table.status}</span>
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
            disabled={isDeleting || hasActiveOrder}
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isDeleting ? 'Deleting...' : 'Delete Table'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
