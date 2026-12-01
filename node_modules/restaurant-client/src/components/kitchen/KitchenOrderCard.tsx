import React, { useState, useEffect } from 'react';
import {
  Clock,
  AlertTriangle,
  ChefHat,
  CheckCircle2,
  ArrowRight,
  User,
} from 'lucide-react';
import { KitchenOrderTicket, KitchenOrderStatus } from '../../types/kitchen';
import { VegNonVegBadge } from '../menu/VegNonVegBadge';

interface KitchenOrderCardProps {
  order: KitchenOrderTicket;
  onUpdateStatus: (orderId: string, nextStatus: KitchenOrderStatus) => Promise<void>;
  isUpdating: boolean;
}

export const KitchenOrderCard: React.FC<KitchenOrderCardProps> = ({
  order,
  onUpdateStatus,
  isUpdating,
}) => {
  // Live elapsed seconds timer
  const [secondsElapsed, setSecondsElapsed] = useState<number>(() => {
    const diff = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 1000);
    return Math.max(0, diff);
  });

  useEffect(() => {
    // Only increment timer if order is not completed/cancelled
    if (order.status === 'SERVED' || order.status === 'COMPLETED' || order.status === 'CANCELLED') {
      return;
    }

    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [order.status, order.createdAt]);

  const elapsedMinutes = Math.floor(secondsElapsed / 60);
  const elapsedSecs = secondsElapsed % 60;
  const formattedTime = `${elapsedMinutes.toString().padStart(2, '0')}:${elapsedSecs.toString().padStart(2, '0')}`;

  const estimatedMinutes = order.estimatedMinutes || 20;
  const isDelayed =
    order.status !== 'READY' &&
    order.status !== 'SERVED' &&
    order.status !== 'COMPLETED' &&
    elapsedMinutes >= estimatedMinutes;

  const delayOverdueMinutes = Math.max(0, elapsedMinutes - estimatedMinutes);

  // Status visual variants
  const statusStyles: Record<
    KitchenOrderStatus,
    { badge: string; border: string; label: string; headerBg: string }
  > = {
    NEW: {
      badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 animate-pulse',
      border: 'border-emerald-500/40 hover:border-emerald-500/70',
      label: 'NEW ORDER',
      headerBg: 'bg-gradient-to-r from-emerald-950/40 to-transparent',
    },
    ACCEPTED: {
      badge: 'bg-amber-950/80 text-amber-300 border-amber-500/50',
      border: 'border-amber-500/40 hover:border-amber-500/70',
      label: 'ACCEPTED',
      headerBg: 'bg-gradient-to-r from-amber-950/30 to-transparent',
    },
    PREPARING: {
      badge: 'bg-orange-950/80 text-[#ff771f] border-[#ff6200]/50 animate-pulse',
      border: 'border-[#ff6200]/50 hover:border-[#ff6200]/80',
      label: 'PREPARING',
      headerBg: 'bg-gradient-to-r from-orange-950/30 to-transparent',
    },
    READY: {
      badge: 'bg-sky-950/80 text-sky-300 border-sky-500/50',
      border: 'border-sky-500/40 hover:border-sky-500/70',
      label: 'READY FOR PICKUP',
      headerBg: 'bg-gradient-to-r from-sky-950/30 to-transparent',
    },
    SERVED: {
      badge: 'bg-neutral-800 text-neutral-300 border-neutral-700',
      border: 'border-neutral-800',
      label: 'SERVED',
      headerBg: 'bg-neutral-900',
    },
    COMPLETED: {
      badge: 'bg-neutral-800 text-neutral-400 border-neutral-700',
      border: 'border-neutral-800',
      label: 'COMPLETED',
      headerBg: 'bg-neutral-900',
    },
    CANCELLED: {
      badge: 'bg-rose-950/80 text-rose-300 border-rose-500/50',
      border: 'border-rose-900/50',
      label: 'CANCELLED',
      headerBg: 'bg-rose-950/20',
    },
  };

  const currentStyle = statusStyles[order.status] || statusStyles.NEW;

  return (
    <div
      className={`rounded-2xl bg-[#0f1118] border transition-all duration-200 flex flex-col justify-between overflow-hidden shadow-card-dark ${
        isDelayed ? 'border-rose-500/80 shadow-rose-950/30 shadow-2xl ring-1 ring-rose-500/30' : currentStyle.border
      }`}
    >
      {/* 1. Ticket Header */}
      <div className={`p-4 border-b border-[#1b1e2a] ${currentStyle.headerBg}`}>
        <div className="flex items-center justify-between gap-2">
          {/* Table Number Pill */}
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-xl bg-white text-black font-mono font-black text-xs shadow-md">
              Table #{order.tableNumber}
            </span>
            <span className="text-[11px] font-mono text-neutral-400">
              {order.section}
            </span>
          </div>

          {/* Ticket Number */}
          <span className="font-mono text-xs font-bold text-[#ff6200]">
            {order.orderNumber}
          </span>
        </div>

        {/* Timer, Delayed Alert & Status Badge */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                isDelayed
                  ? 'bg-rose-950/80 text-rose-300 border border-rose-500/50 animate-pulse'
                  : 'bg-[#181a24] text-neutral-300 border border-[#242738]'
              }`}
            >
              <Clock className={`w-3.5 h-3.5 ${isDelayed ? 'text-rose-400 animate-spin' : 'text-neutral-400'}`} />
              <span>{formattedTime}</span>
            </div>

            {isDelayed && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-rose-600 text-white uppercase tracking-wider animate-bounce">
                <AlertTriangle className="w-3 h-3" />
                DELAYED (+{delayOverdueMinutes}m)
              </span>
            )}
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${currentStyle.badge}`}
          >
            ● {currentStyle.label}
          </span>
        </div>

        {order.customerName && (
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-neutral-400">
            <User className="w-3 h-3 text-neutral-500" />
            <span>Guest: <strong className="text-white">{order.customerName}</strong></span>
          </div>
        )}
      </div>

      {/* 2. Order Items List */}
      <div className="p-4 space-y-3 flex-1 overflow-y-auto">
        <div className="space-y-2.5 divide-y divide-[#171a25]">
          {order.items.map((item) => (
            <div key={item.id} className="pt-2 first:pt-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="mt-0.5 shrink-0">
                    <VegNonVegBadge isVeg={item.isVeg} size="sm" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-white bg-[#191c28] px-2 py-0.5 rounded-lg border border-[#232737]">
                        {item.quantity}x
                      </span>
                      <span className="text-xs font-bold text-neutral-100 leading-snug">
                        {item.name}
                      </span>
                    </div>

                    {/* Item Customizations */}
                    {item.specialNotes && (
                      <div className="mt-1 ml-1 px-2 py-1 rounded bg-[#161822] border border-[#222533] text-[11px] text-amber-300 font-medium">
                        {item.specialNotes}
                      </div>
                    )}
                  </div>
                </div>

                <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                  ~{item.prepTimeMinutes}m
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* General Order Instructions / Allergies Callout */}
        {order.specialNotes && (
          <div className="p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/40 text-amber-200 text-xs">
            <span className="font-bold flex items-center gap-1 text-amber-400 text-[11px] uppercase tracking-wider mb-0.5">
              <AlertTriangle className="w-3 h-3" /> Special Table Request
            </span>
            <p className="italic">{order.specialNotes}</p>
          </div>
        )}
      </div>

      {/* 3. Ticket Action Footer */}
      <div className="p-3.5 border-t border-[#1b1e2a] bg-[#0c0d12]">
        {order.status === 'NEW' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'ACCEPTED')}
            disabled={isUpdating}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition shadow-glow-emerald flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>Accept Order</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        {order.status === 'ACCEPTED' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'PREPARING')}
            disabled={isUpdating}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-[#ff6200] hover:bg-[#e05600] transition shadow-glow-orange flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ChefHat className="w-4 h-4" />
            <span>Start Preparing</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        {order.status === 'PREPARING' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'READY')}
            disabled={isUpdating}
            className="w-full py-3 px-4 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 transition shadow-glow-sky flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Mark Ready for Pickup</span>
          </button>
        )}

        {order.status === 'READY' && (
          <div className="flex items-center gap-2">
            <div className="flex-1 py-2 px-3 rounded-xl bg-sky-950/50 border border-sky-500/30 text-sky-300 text-[11px] font-bold text-center">
              Ready for Floor Server
            </div>
            <button
              onClick={() => onUpdateStatus(order.id, 'SERVED')}
              disabled={isUpdating}
              className="py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-[11px] font-bold transition"
              title="Mark as Served to Table"
            >
              Bump ✓
            </button>
          </div>
        )}

        {(order.status === 'SERVED' || order.status === 'COMPLETED') && (
          <div className="py-2 text-center text-xs font-mono text-neutral-500">
            Order Fulfilled • Served to Table #{order.tableNumber}
          </div>
        )}
      </div>
    </div>
  );
};
