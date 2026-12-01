import React, { useState } from 'react';
import { X, Plus, AlertCircle } from 'lucide-react';
import { CreateTablePayload, TableStatus, TableSection, TableShape } from '../../types/table';

interface StaffOption {
  id: string;
  firstName: string;
  lastName: string;
  employeeId: string;
}

interface AddTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTablePayload) => Promise<void>;
  suggestedTableNumber: number;
  staffOptions: StaffOption[];
}

export const AddTableModal: React.FC<AddTableModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  suggestedTableNumber,
  staffOptions,
}) => {
  const [tableNumber, setTableNumber] = useState<number>(suggestedTableNumber);
  const [name, setName] = useState<string>(`Table ${suggestedTableNumber}`);
  const [capacity, setCapacity] = useState<number>(4);
  const [section, setSection] = useState<TableSection>('MAIN_DINING');
  const [shape, setShape] = useState<TableShape>('SQUARE');
  const [status, setStatus] = useState<TableStatus>('AVAILABLE');
  const [assignedWaiterId, setAssignedWaiterId] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (tableNumber <= 0) {
      setValidationError('Table number must be greater than zero.');
      return;
    }

    if (capacity < 1 || capacity > 30) {
      setValidationError('Seating capacity must be between 1 and 30 persons.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        tableNumber: Number(tableNumber),
        name: name.trim() || `Table ${tableNumber}`,
        capacity: Number(capacity),
        section,
        shape,
        status,
        assignedWaiterId: assignedWaiterId || null,
      });
      onClose();
    } catch (err: unknown) {
      setValidationError(err instanceof Error ? err.message : 'Failed to add table.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161f] border border-[#272a39] w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
          <div>
            <span className="text-[10px] font-mono text-[#ff8533] uppercase">Floor Architecture</span>
            <h3 className="text-lg font-bold text-white tracking-tight">Add Dining Table</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#202330]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {validationError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Table Number *</label>
              <input
                type="number"
                min="1"
                value={tableNumber}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTableNumber(val);
                  setName(`Table ${val}`);
                }}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Seating Capacity *</label>
              <input
                type="number"
                min="1"
                max="30"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-neutral-400 block mb-1">Display Label / Booth Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. VIP Booth 4, Patio Corner"
              className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Dining Section</label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value as TableSection)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              >
                <option value="MAIN_DINING">Main Dining</option>
                <option value="PATIO">Open-Air Patio</option>
                <option value="VIP_LOUNGE">VIP Lounge</option>
                <option value="BAR">Bar Terrace</option>
              </select>
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Table Geometry</label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value as TableShape)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              >
                <option value="SQUARE">Square (Standard)</option>
                <option value="ROUND">Round (Bistro)</option>
                <option value="RECTANGLE">Rectangle (Banquet)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Initial Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TableStatus)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              >
                <option value="AVAILABLE">Available</option>
                <option value="OCCUPIED">Occupied</option>
                <option value="RESERVED">Reserved</option>
                <option value="CLEANING">Cleaning</option>
              </select>
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Assign Server</label>
              <select
                value={assignedWaiterId}
                onChange={(e) => setAssignedWaiterId(e.target.value)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              >
                <option value="">Unassigned</option>
                {staffOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.firstName} {s.lastName} ({s.employeeId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#222533]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#1e212d] hover:bg-[#282c3c] text-neutral-300 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white text-xs font-semibold shadow-glow-orange-sm transition disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{isSubmitting ? 'Creating...' : 'Create Table'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
