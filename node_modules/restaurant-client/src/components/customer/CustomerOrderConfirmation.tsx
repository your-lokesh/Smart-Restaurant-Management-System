import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  UtensilsCrossed,
  ChefHat,
  BellRing,
  Receipt,
  Star,
} from 'lucide-react';
import { PlacedOrder } from '../../types/customer';
import { CustomerAssistanceModal } from './CustomerAssistanceModal';
import { CustomerFeedbackModal } from './CustomerFeedbackModal';

interface CustomerOrderConfirmationProps {
  order: PlacedOrder;
  onOrderMore: () => void;
}

export const CustomerOrderConfirmation: React.FC<CustomerOrderConfirmationProps> = ({
  order,
  onOrderMore,
}) => {
  const [isAssistanceOpen, setIsAssistanceOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#07080a] text-white flex flex-col items-center justify-start p-4 py-8">
      <div className="w-full max-w-lg space-y-5 animate-in fade-in zoom-in-95 duration-250">
        {/* Success Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-b from-[#121c17] to-[#0f141a] border border-emerald-500/40 text-center shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-3 shadow-glow-emerald">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 inline-block mb-2">
            Order Confirmed & Sent to Kitchen
          </span>

          <h1 className="text-2xl font-black tracking-tight text-white">
            Thank you{order.customerName ? `, ${order.customerName}` : ''}!
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
            Your dining order has been received by our culinary kitchen brigade and is now in active preparation.
          </p>

          <div className="mt-4 pt-4 border-t border-emerald-500/20 flex items-center justify-center gap-6 text-xs font-mono">
            <div>
              <p className="text-[10px] uppercase text-neutral-500">Order Ticket</p>
              <p className="text-base font-black text-[#ff6200]">{order.orderNumber}</p>
            </div>
            <div className="h-7 w-[1px] bg-emerald-500/20" />
            <div>
              <p className="text-[10px] uppercase text-neutral-500">Table</p>
              <p className="text-base font-bold text-white">#{order.tableNumber}</p>
            </div>
            <div className="h-7 w-[1px] bg-emerald-500/20" />
            <div>
              <p className="text-[10px] uppercase text-neutral-500">Estimated Prep</p>
              <p className="text-base font-bold text-emerald-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                ~{order.estimatedMinutes || 18}m
              </p>
            </div>
          </div>
        </div>

        {/* Live Prep Timeline */}
        <div className="p-4 rounded-xl bg-[#10121a] border border-[#1e212d] shadow-card-dark">
          <div className="flex items-center justify-between text-xs font-semibold mb-3">
            <span className="text-neutral-300 flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-[#ff6200]" />
              <span>Kitchen Status</span>
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#ff6200]/15 text-[#ff771f] border border-[#ff6200]/30 animate-pulse">
              ● {order.status === 'RECEIVED' ? 'PREPARING' : order.status}
            </span>
          </div>

          <div className="relative pt-2 pb-1">
            <div className="h-1.5 w-full bg-[#1b1e2a] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#ff6200] to-emerald-400 w-1/3 rounded-full animate-pulse" />
            </div>
            <div className="flex justify-between text-[10px] font-mono text-neutral-500 mt-2">
              <span className="text-emerald-400 font-bold">1. Received</span>
              <span className="text-[#ff6200] font-bold">2. In Preparation</span>
              <span>3. Served</span>
            </div>
          </div>
        </div>

        {/* Itemized Order Receipt */}
        <div className="p-5 rounded-2xl bg-[#0f1118] border border-[#1e212d] shadow-card-dark space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b1e2a]">
            <div className="flex items-center gap-2 text-neutral-300 text-xs font-bold uppercase tracking-wider">
              <Receipt className="w-4 h-4 text-[#ff6200]" />
              <span>Itemized Receipt</span>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">
              {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>

          <div className="space-y-3 divide-y divide-[#181a24]">
            {order.items.map((item) => (
              <div key={item.id} className="pt-2 first:pt-0 flex items-start justify-between gap-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white">{item.quantity}x</span>
                    <span className="font-semibold text-neutral-200">{item.name}</span>
                  </div>
                  {item.specialNotes && (
                    <p className="text-[10px] text-neutral-400 italic mt-0.5 ml-6">
                      Note: {item.specialNotes}
                    </p>
                  )}
                </div>
                <span className="font-mono font-bold text-neutral-300 shrink-0">
                  ₹{item.price * item.quantity}
                </span>
              </div>
            ))}
          </div>

          {order.specialNotes && (
            <div className="p-3 rounded-xl bg-[#141620] border border-[#202330] text-[11px] text-neutral-300">
              <span className="font-bold text-[#ff6200] block mb-0.5">Table Instructions:</span>
              <p className="italic text-neutral-400">"{order.specialNotes}"</p>
            </div>
          )}

          {/* Pricing Breakdown */}
          <div className="pt-3 border-t border-[#1b1e2a] space-y-1.5 text-xs">
            <div className="flex justify-between text-neutral-400">
              <span>Subtotal</span>
              <span className="font-mono text-white">₹{order.subtotal}</span>
            </div>
            <div className="flex justify-between text-neutral-400">
              <span>Restaurant GST (5%)</span>
              <span className="font-mono text-white">₹{order.tax}</span>
            </div>
            <div className="flex justify-between text-base font-black pt-2 border-t border-[#1b1e2a] text-white">
              <span>Total Bill (INR)</span>
              <span className="font-mono text-[#ff6200] text-lg">₹{order.total}</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="space-y-2.5">
          <button
            onClick={onOrderMore}
            className="w-full py-3.5 px-4 rounded-xl text-xs font-bold text-white bg-[#ff6200] hover:bg-[#e05600] transition flex items-center justify-center gap-2 shadow-glow-orange"
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Order Additional Items</span>
          </button>

          <button
            onClick={() => setIsAssistanceOpen(true)}
            className="w-full py-3 px-4 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-2 bg-[#141620] hover:bg-[#1a1c27] border-[#222533] text-neutral-300 hover:text-white"
          >
            <BellRing className="w-4 h-4 text-[#ff6200]" />
            <span>Need Assistance? Call Table Waiter / Request Bill</span>
          </button>

          <button
            onClick={() => setIsFeedbackOpen(true)}
            className="w-full py-3 px-4 rounded-xl text-xs font-semibold border transition flex items-center justify-center gap-2 bg-[#141620] hover:bg-[#1a1c27] border-[#222533] text-amber-300 hover:text-amber-200"
          >
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>Rate Dining Experience & Leave Review ★</span>
          </button>
        </div>

        {/* Customer Assistance Modal */}
        <CustomerAssistanceModal
          isOpen={isAssistanceOpen}
          tableId={order.tableId}
          tableNumber={order.tableNumber}
          section={order.section}
          onClose={() => setIsAssistanceOpen(false)}
        />

        {/* Customer Feedback Modal */}
        <CustomerFeedbackModal
          isOpen={isFeedbackOpen}
          tableId={order.tableId}
          tableNumber={order.tableNumber}
          orderId={order.id}
          onClose={() => setIsFeedbackOpen(false)}
        />

        <p className="text-[10px] text-center text-neutral-500">
          Aura Restaurant Operating System • Table #{order.tableNumber} Session
        </p>
      </div>
    </div>
  );
};
