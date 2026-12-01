import React, { useState } from 'react';
import {
  X,
  BellRing,
  Droplets,
  Receipt,
  Utensils,
  Check,
  Clock,
} from 'lucide-react';
import { ServiceRequestType, ServiceRequestDTO } from '../../types/waiter';
import { requestCustomerAssistanceApi } from '../../api/waiter';

interface CustomerAssistanceModalProps {
  isOpen: boolean;
  tableId: string;
  tableNumber: number;
  section: string;
  activeRequests?: ServiceRequestDTO[];
  onClose: () => void;
  onRequestSubmitted?: (req: ServiceRequestDTO) => void;
}

const ASSISTANCE_OPTIONS: Array<{
  type: ServiceRequestType;
  title: string;
  desc: string;
  icon: React.ElementType;
  color: string;
  border: string;
}> = [
  {
    type: 'CALL_WAITER',
    title: 'Call Table Server',
    desc: 'Request waiter to come to table',
    icon: BellRing,
    color: 'text-[#ff6200] bg-[#ff6200]/15',
    border: 'border-[#ff6200]/40 hover:border-[#ff6200]',
  },
  {
    type: 'WATER',
    title: 'Water Refill',
    desc: 'Chilled or room-temp water pitcher',
    icon: Droplets,
    color: 'text-sky-400 bg-sky-500/15',
    border: 'border-sky-500/30 hover:border-sky-500',
  },
  {
    type: 'BILL',
    title: 'Request Bill / Check',
    desc: 'Request itemized check for payment',
    icon: Receipt,
    color: 'text-emerald-400 bg-emerald-500/15',
    border: 'border-emerald-500/30 hover:border-emerald-500',
  },
  {
    type: 'GENERAL',
    title: 'Cutlery & Napkins',
    desc: 'Extra spoons, forks, plates or condiments',
    icon: Utensils,
    color: 'text-purple-400 bg-purple-500/15',
    border: 'border-purple-500/30 hover:border-purple-500',
  },
];

export const CustomerAssistanceModal: React.FC<CustomerAssistanceModalProps> = ({
  isOpen,
  tableId,
  tableNumber,
  section,
  activeRequests = [],
  onClose,
  onRequestSubmitted,
}) => {
  const [selectedType, setSelectedType] = useState<ServiceRequestType>('CALL_WAITER');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage(null);
    try {
      const res = await requestCustomerAssistanceApi(tableId, selectedType, notes.trim() || undefined);
      setSuccessMessage('Server notified! A floor attendant is on their way to Table #' + tableNumber + '.');
      onRequestSubmitted?.(res);
      setNotes('');
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 2500);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Failed to send assistance request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#12141c] border border-[#232737] w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[#1e212f]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200]">
              <BellRing className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Table Service & Assistance</h3>
              <p className="text-[10px] text-neutral-400 font-mono">
                Table #{tableNumber} • {section}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-[#1a1c27] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success Alert */}
        {successMessage ? (
          <div className="my-6 p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-emerald-200">{successMessage}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            {/* Assistance Options Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {ASSISTANCE_OPTIONS.map((opt) => {
                const isSelected = selectedType === opt.type;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.type}
                    type="button"
                    onClick={() => setSelectedType(opt.type)}
                    className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#1a1d2c] border-[#ff6200] shadow-glow-orange-sm'
                        : `bg-[#151722] ${opt.border} text-neutral-400 hover:text-white`
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 ${opt.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className={`text-xs font-bold leading-tight ${isSelected ? 'text-white' : 'text-neutral-200'}`}>
                        {opt.title}
                      </p>
                      <p className="text-[10px] text-neutral-500 mt-0.5 line-clamp-1">{opt.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Optional Notes */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
                Details or Special Requests <span className="text-neutral-500 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Warm water please, split the bill, extra napkins..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0b0c10] border border-[#232737] text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
              />
            </div>

            {/* Active Pending Requests */}
            {activeRequests.length > 0 && (
              <div className="p-3 rounded-xl bg-[#0d0e14] border border-[#1d202d] space-y-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#ff6200]" />
                  Active Requests for Table #{tableNumber}
                </span>
                <div className="space-y-1">
                  {activeRequests.map((r) => (
                    <div key={r.id} className="text-xs flex items-center justify-between text-neutral-300">
                      <span>• {r.requestType.replace('_', ' ')}</span>
                      <span className="text-[10px] font-mono text-amber-400 font-bold">
                        {r.status === 'PENDING' ? 'Awaiting Attendant' : 'Attendant On Way 🏃'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-[#ff6200] hover:bg-[#e05600] transition flex items-center justify-center gap-2 shadow-glow-orange disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Notifying Floor Server...</span>
                </>
              ) : (
                <>
                  <BellRing className="w-4 h-4" />
                  <span>Send Request to Server</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
