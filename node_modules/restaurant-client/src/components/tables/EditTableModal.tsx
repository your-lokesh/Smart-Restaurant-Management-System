import React, { useState } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import { RestaurantTable, UpdateTablePayload, TableStatus, TableSection, TableShape } from '../../types/table';

interface StaffOption {
  id: string;
  firstName: string;
  lastName: string;
  employeeId: string;
}

interface EditTableModalProps {
  isOpen: boolean;
  table: RestaurantTable | null;
  onClose: () => void;
  onSubmit: (id: string, payload: UpdateTablePayload) => Promise<void>;
  staffOptions: StaffOption[];
}

export const EditTableModal: React.FC<EditTableModalProps> = ({
  isOpen,
  table,
  onClose,
  onSubmit,
  staffOptions,
}) => {
  if (!isOpen || !table) return null;

  const [tableNumber, setTableNumber] = useState<number>(table.tableNumber);
  const [name, setName] = useState<string>(table.name || '');
  const [capacity, setCapacity] = useState<number>(table.capacity);
  const [status, setStatus] = useState<TableStatus>(table.status);
  const [section, setSection] = useState<TableSection>(table.section);
  const [shape, setShape] = useState<TableShape>(table.shape);
  const [assignedWaiterId, setAssignedWaiterId] = useState<string>(table.assignedWaiterId || '');
  const [currentGuestCount, setCurrentGuestCount] = useState<number>(table.currentGuestCount);
  const [reservationNotes, setReservationNotes] = useState<string>(table.reservationNotes || '');
  const [activeOrderId, setActiveOrderId] = useState<string>(table.activeOrderId || '');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (tableNumber <= 0) {
      setValidationError('Table number must be greater than zero.');
      return;
    }

    if (capacity < 1) {
      setValidationError('Capacity must be at least 1 person.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(table.id, {
        tableNumber: Number(tableNumber),
        name: name.trim() || `Table ${tableNumber}`,
        capacity: Number(capacity),
        status,
        section,
        shape,
        assignedWaiterId: assignedWaiterId || null,
        currentGuestCount: Number(currentGuestCount),
        reservationNotes: reservationNotes.trim() || null,
        activeOrderId: activeOrderId.trim() || null,
      });
      onClose();
    } catch (err: unknown) {
      setValidationError(err instanceof Error ? err.message : 'Failed to update table.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161f] border border-[#272a39] w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
          <div>
            <span className="text-[10px] font-mono text-[#ff8533] uppercase">Table Configuration</span>
            <h3 className="text-lg font-bold text-white tracking-tight">Edit Table #{table.tableNumber}</h3>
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
              <label className="text-neutral-400 block mb-1">Table Number</label>
              <input
                type="number"
                min="1"
                value={tableNumber}
                onChange={(e) => setTableNumber(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Display Label</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. T-04 Booth"
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Seating Capacity</label>
              <input
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
                required
              />
            </div>

            <div>
              <label className="text-neutral-400 block mb-1">Status</label>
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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Section</label>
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
              <label className="text-neutral-400 block mb-1">Shape</label>
              <select
                value={shape}
                onChange={(e) => setShape(e.target.value as TableShape)}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              >
                <option value="SQUARE">Square</option>
                <option value="ROUND">Round</option>
                <option value="RECTANGLE">Rectangle</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-400 block mb-1">Assigned Waiter</label>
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

            <div>
              <label className="text-neutral-400 block mb-1">Current Seated Guests</label>
              <input
                type="number"
                min="0"
                value={currentGuestCount}
                onChange={(e) => setCurrentGuestCount(Number(e.target.value))}
                className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
              />
            </div>
          </div>

          <div>
            <label className="text-neutral-400 block mb-1">Active Order ID (if any)</label>
            <input
              type="text"
              value={activeOrderId}
              onChange={(e) => setActiveOrderId(e.target.value)}
              placeholder="e.g. ORD-1049"
              className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
            />
          </div>

          <div>
            <label className="text-neutral-400 block mb-1">Reservation / Special Notes</label>
            <textarea
              rows={2}
              value={reservationNotes}
              onChange={(e) => setReservationNotes(e.target.value)}
              placeholder="e.g. Anniversary dinner, high chair needed, dietary allergy"
              className="w-full bg-[#0e1015] border border-[#242735] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
            />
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
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : 'Update Table'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
