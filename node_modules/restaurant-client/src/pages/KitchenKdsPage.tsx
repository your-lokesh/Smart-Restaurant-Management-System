import React, { useState, useEffect, useCallback } from 'react';
import {
  ChefHat,
  Bell,
  BellOff,
  RefreshCw,
  CheckCircle2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { KitchenOrderTicket, KitchenStats, KitchenOrderStatus } from '../types/kitchen';
import { fetchKitchenOrdersApi, updateKitchenOrderStatusApi, fetchKitchenStatsApi } from '../api/kitchen';
import { KitchenOrderCard } from '../components/kitchen/KitchenOrderCard';
import { ToastNotification, ToastMessage } from '../components/tables/ToastNotification';
import { useAuth } from '../context/AuthContext';
import { getSocket, onNewOrder, onOrderStatusUpdated } from '../services/socket';
import { playKitchenChime } from '../utils/audio';

export const KitchenKdsPage: React.FC = () => {
  const { token } = useAuth();

  const [orders, setOrders] = useState<KitchenOrderTicket[]>([]);
  const [stats, setStats] = useState<KitchenStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('ACTIVE');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Audio Notifications (Default ON for Kitchen Display)
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(() => {
    return localStorage.getItem('aura_kds_sound_muted') === 'true';
  });

  // Socket Connection Status
  const [isSocketConnected, setIsSocketConnected] = useState<boolean>(false);

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleSound = () => {
    setIsSoundMuted((prev) => {
      const next = !prev;
      localStorage.setItem('aura_kds_sound_muted', String(next));
      if (!next) {
        // Play sample chime to confirm audio is active
        playKitchenChime();
        addToast('info', 'Audio Alerts Enabled', 'Kitchen bell chime will sound on all incoming orders.');
      }
      return next;
    });
  };

  // Load Kitchen Data
  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const [ordersData, statsData] = await Promise.all([
        fetchKitchenOrdersApi(token, activeTab === 'DELAYED' ? 'ACTIVE' : activeTab),
        fetchKitchenStatsApi(token),
      ]);
      setOrders(ordersData);
      setStats(statsData);
    } catch (err: unknown) {
      addToast('error', 'KDS Sync Error', err instanceof Error ? err.message : 'Failed to fetch kitchen orders.');
    } finally {
      setIsLoading(false);
    }
  }, [token, activeTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-Time Socket.IO Subscriptions
  useEffect(() => {
    const socket = getSocket();

    const handleConnect = () => setIsSocketConnected(true);
    const handleDisconnect = () => setIsSocketConnected(false);

    if (socket.connected) {
      setIsSocketConnected(true);
    }

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // 1. Listen for Incoming Customer Orders in Real-Time
    const unsubscribeNew = onNewOrder((newOrder: KitchenOrderTicket) => {
      console.log('[KDS] New order received in real-time:', newOrder.orderNumber);

      // Sound notification (if not muted)
      if (!isSoundMuted) {
        playKitchenChime();
      }

      // Prepend to orders list
      setOrders((prev) => {
        const exists = prev.some((o) => o.id === newOrder.id);
        if (exists) return prev;
        return [newOrder, ...prev];
      });

      // Update stats
      fetchKitchenStatsApi(token || '').then(setStats).catch(() => {});

      addToast(
        'info',
        `New Order #${newOrder.orderNumber}!`,
        `Table #${newOrder.tableNumber} • ${newOrder.items.length} items (${newOrder.section})`
      );
    });

    // 2. Listen for Status Updates from Other Stations
    const unsubscribeStatus = onOrderStatusUpdated((evt) => {
      setOrders((prev) =>
        prev
          .map((o) => (o.id === evt.orderId ? { ...o, status: evt.status as KitchenOrderStatus } : o))
          .filter((o) => o.status !== 'COMPLETED')
      );
      fetchKitchenStatsApi(token || '').then(setStats).catch(() => {});
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      unsubscribeNew();
      unsubscribeStatus();
    };
  }, [isSoundMuted, token]);

  // Order Status Progression Handler
  const handleUpdateStatus = async (orderId: string, nextStatus: KitchenOrderStatus) => {
    if (!token) return;
    setUpdatingOrderId(orderId);
    try {
      const updated = await updateKitchenOrderStatusApi(token, orderId, nextStatus);

      // Optimistic update
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? updated : o))
      );

      // Update stats
      fetchKitchenStatsApi(token).then(setStats).catch(() => {});

      addToast(
        'success',
        `Order #${updated.orderNumber} -> ${updated.status}`,
        `Table #${updated.tableNumber} updated successfully.`
      );
    } catch (err: unknown) {
      addToast('error', 'Status Update Failed', err instanceof Error ? err.message : 'Error updating order.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Filtered list based on active tab
  const displayedOrders = orders.filter((order) => {
    if (activeTab === 'DELAYED') {
      return order.isDelayed;
    }
    if (activeTab === 'ACTIVE' || activeTab === 'ALL') {
      return order.status !== 'SERVED' && order.status !== 'COMPLETED' && order.status !== 'CANCELLED';
    }
    return order.status === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0f1117] border border-[#1b1e28] shadow-card-dark">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ff6200] to-[#d94800] flex items-center justify-center text-white shadow-glow-orange shrink-0">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                Kitchen Display System (KDS)
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-orange-500/10 text-[#ff6200] border border-[#ff6200]/25">
                Version 6.0 Live
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Real-time touchless order pipeline • Socket.IO synchronized kitchen dispatch with audio alerts.
            </p>
          </div>
        </div>

        {/* Action Controls & Real-Time Connection Indicator */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Socket Gateway Status */}
          <div
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-mono font-semibold ${
              isSocketConnected
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-400'
            }`}
          >
            {isSocketConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                <span>Socket.IO Live</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                <span>Reconnecting...</span>
              </>
            )}
          </div>

          {/* Sound Notification Toggle */}
          <button
            onClick={toggleSound}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              isSoundMuted
                ? 'bg-[#161822] text-neutral-400 hover:text-white border-[#242738]'
                : 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40 shadow-glow-emerald-sm'
            }`}
            title={isSoundMuted ? 'Click to enable kitchen audio chime' : 'Click to mute kitchen audio chime'}
          >
            {isSoundMuted ? (
              <>
                <BellOff className="w-4 h-4 text-neutral-500" />
                <span>Audio Muted</span>
              </>
            ) : (
              <>
                <Bell className="w-4 h-4 text-emerald-400 animate-bounce" />
                <span>Chime Active</span>
              </>
            )}
          </button>

          {/* Refresh Button */}
          <button
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 bg-[#161822] hover:bg-[#1e212f] border border-[#232737] transition"
            title="Refresh Orders"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. KDS Telemetry Stats Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Active Pipeline */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-[#1d202b] shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">Total Active</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-white">
              {stats ? stats.activeCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-neutral-500">Tickets</span>
          </div>
        </div>

        {/* New Orders */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-emerald-950/40 shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-emerald-400/90">New Orders</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {stats ? stats.newCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-emerald-500/70">Awaiting Chef</span>
          </div>
        </div>

        {/* In Preparation */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-orange-950/40 shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-[#ff771f]">In Cooking</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-[#ff6200]">
              {stats ? stats.preparingCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-orange-500/70">Pan / Oven</span>
          </div>
        </div>

        {/* Ready for Pickup */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-sky-950/40 shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-sky-400">Ready for Server</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-sky-400">
              {stats ? stats.readyCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-sky-500/70">Plated</span>
          </div>
        </div>

        {/* Delayed Overdue */}
        <div className={`p-4 rounded-xl bg-[#11131a] border shadow-card-dark ${
          stats && stats.delayedCount > 0 ? 'border-rose-500/50 bg-rose-950/10' : 'border-[#1d202b]'
        }`}>
          <p className="text-[10px] uppercase font-mono tracking-wider text-rose-400">Delayed Tickets</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-rose-400">
              {stats ? stats.delayedCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-rose-500/70">Exceeded Time</span>
          </div>
        </div>
      </div>

      {/* 3. Filter Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { key: 'ACTIVE', label: 'All Active Tickets', count: stats?.activeCount },
          { key: 'NEW', label: 'New Orders', count: stats?.newCount },
          { key: 'ACCEPTED', label: 'Accepted', count: stats?.acceptedCount },
          { key: 'PREPARING', label: 'Preparing', count: stats?.preparingCount },
          { key: 'READY', label: 'Ready for Pickup', count: stats?.readyCount },
          { key: 'DELAYED', label: '⚠️ Delayed', count: stats?.delayedCount, isDelayed: true },
        ].map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-2 ${
                isSelected
                  ? tab.isDelayed
                    ? 'bg-rose-600 text-white shadow-glow-rose'
                    : 'bg-[#ff6200] text-white shadow-glow-orange'
                  : tab.isDelayed && (tab.count || 0) > 0
                  ? 'bg-rose-950/30 text-rose-300 border border-rose-500/40 hover:bg-rose-950/50'
                  : 'bg-[#141620] text-neutral-400 hover:text-white border border-[#202330]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isSelected ? 'bg-black/20 text-white' : 'bg-[#1e2230] text-neutral-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Ticket Display Grid */}
      {isLoading ? (
        <div className="min-h-[340px] rounded-2xl bg-[#0f1117] border border-[#1b1e28] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200] animate-pulse mb-3">
            <ChefHat className="w-6 h-6 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-white">Loading Kitchen Display Tickets...</p>
          <p className="text-xs text-neutral-500 mt-1">Connecting to kitchen order queue.</p>
        </div>
      ) : displayedOrders.length === 0 ? (
        <div className="min-h-[340px] rounded-2xl bg-[#0f1117] border border-[#1b1e28] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#161822] border border-[#232737] flex items-center justify-center text-neutral-500 mb-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-400" />
          </div>
          <h3 className="text-base font-bold text-white">Kitchen Line is Clear</h3>
          <p className="text-xs text-neutral-400 max-w-sm mt-1">
            No active tickets in the "{activeTab}" view. New customer orders from dining tables will appear here in real time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayedOrders.map((order) => (
            <KitchenOrderCard
              key={order.id}
              order={order}
              onUpdateStatus={handleUpdateStatus}
              isUpdating={updatingOrderId === order.id}
            />
          ))}
        </div>
      )}

      {/* Toast Notification Container */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
