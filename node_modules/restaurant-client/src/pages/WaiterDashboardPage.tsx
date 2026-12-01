import React, { useState, useEffect, useCallback } from 'react';
import {
  UtensilsCrossed,
  BellRing,
  Droplets,
  Receipt,
  Utensils,
  Clock,
  CheckCircle2,
  RefreshCw,
  Users,
  Wifi,
  WifiOff,
  Check,
  CheckCheck,
} from 'lucide-react';
import {
  WaiterTableOverview,
  ServiceRequestDTO,
  WaiterStats,
  ServiceRequestType,
} from '../types/waiter';
import {
  fetchWaiterTablesApi,
  fetchWaiterRequestsApi,
  updateServiceRequestStatusApi,
  serveOrderApi,
  fetchWaiterStatsApi,
} from '../api/waiter';
import { ToastNotification, ToastMessage } from '../components/tables/ToastNotification';
import { useAuth } from '../context/AuthContext';
import {
  getSocket,
  onOrderStatusUpdated,
  onServiceRequestCreated,
  onServiceRequestUpdated,
} from '../services/socket';
import { playKitchenChime } from '../utils/audio';

const REQUEST_TYPE_CONFIG: Record<
  ServiceRequestType,
  { label: string; icon: React.ElementType; color: string; badge: string }
> = {
  CALL_WAITER: {
    label: 'Call Server',
    icon: BellRing,
    color: 'text-[#ff6200]',
    badge: 'bg-[#ff6200]/15 text-[#ff771f] border-[#ff6200]/30',
  },
  WATER: {
    label: 'Water Refill',
    icon: Droplets,
    color: 'text-sky-400',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  BILL: {
    label: 'Bill / Check',
    icon: Receipt,
    color: 'text-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  GENERAL: {
    label: 'Cutlery & Napkins',
    icon: Utensils,
    color: 'text-purple-400',
    badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
};

export const WaiterDashboardPage: React.FC = () => {
  const { token } = useAuth();

  const [tables, setTables] = useState<WaiterTableOverview[]>([]);
  const [requests, setRequests] = useState<ServiceRequestDTO[]>([]);
  const [stats, setStats] = useState<WaiterStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [assignedOnly, setAssignedOnly] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'tables' | 'requests' | 'ready'>('tables');
  const [isSocketConnected, setIsSocketConnected] = useState<boolean>(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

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

  // Load Data
  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const [tablesData, requestsData, statsData] = await Promise.all([
        fetchWaiterTablesApi(token, assignedOnly),
        fetchWaiterRequestsApi(token, 'ACTIVE'),
        fetchWaiterStatsApi(token),
      ]);
      setTables(tablesData);
      setRequests(requestsData);
      setStats(statsData);
    } catch (err: unknown) {
      addToast(
        'error',
        'Waiter Station Sync Error',
        err instanceof Error ? err.message : 'Failed to load floor tables.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [token, assignedOnly]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-Time Socket Subscriptions
  useEffect(() => {
    const socket = getSocket();

    const handleConnect = () => setIsSocketConnected(true);
    const handleDisconnect = () => setIsSocketConnected(false);

    if (socket.connected) setIsSocketConnected(true);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // 1. Listen for incoming assistance requests from dining tables
    const unsubReqCreated = onServiceRequestCreated((newReq: ServiceRequestDTO) => {
      playKitchenChime();
      setRequests((prev) => [newReq, ...prev.filter((r) => r.id !== newReq.id)]);
      fetchWaiterStatsApi(token || '').then(setStats).catch(() => {});
      addToast(
        'info',
        `Table #${newReq.tableNumber} Requested ${newReq.requestType.replace('_', ' ')}!`,
        newReq.notes ? `"${newReq.notes}"` : `Floor attention requested in ${newReq.section}`
      );
    });

    // 2. Listen for assistance request updates
    const unsubReqUpdated = onServiceRequestUpdated((updatedReq: ServiceRequestDTO) => {
      setRequests((prev) =>
        prev
          .map((r) => (r.id === updatedReq.id ? updatedReq : r))
          .filter((r) => r.status !== 'RESOLVED' && r.status !== 'CANCELLED')
      );
      fetchWaiterStatsApi(token || '').then(setStats).catch(() => {});
    });

    // 3. Listen for Kitchen Status changes (e.g. Order READY for server pickup)
    const unsubOrderStatus = onOrderStatusUpdated((evt) => {
      if (evt.status === 'READY') {
        playKitchenChime();
        addToast(
          'success',
          `🍽️ Order Ready for Pickup! (#${evt.orderNumber})`,
          `Table #${evt.tableNumber} (${evt.section}) - Plated by kitchen chef.`
        );
      }

      // Refresh table active orders
      fetchWaiterTablesApi(token || '', assignedOnly).then(setTables).catch(() => {});
      fetchWaiterStatsApi(token || '').then(setStats).catch(() => {});
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      unsubReqCreated();
      unsubReqUpdated();
      unsubOrderStatus();
    };
  }, [token, assignedOnly]);

  // Handlers
  const handleAcknowledgeRequest = async (requestId: string) => {
    if (!token) return;
    setProcessingId(requestId);
    try {
      const updated = await updateServiceRequestStatusApi(token, requestId, 'ACKNOWLEDGED');
      setRequests((prev) => prev.map((r) => (r.id === requestId ? updated : r)));
      addToast('info', 'Request Acknowledged', `Table #${updated.tableNumber} notified that server is on the way.`);
    } catch (err: unknown) {
      addToast('error', 'Update Failed', err instanceof Error ? err.message : 'Error acknowledging request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleResolveRequest = async (requestId: string) => {
    if (!token) return;
    setProcessingId(requestId);
    try {
      await updateServiceRequestStatusApi(token, requestId, 'RESOLVED');
      setRequests((prev) => prev.filter((r) => r.id !== requestId));
      fetchWaiterStatsApi(token).then(setStats).catch(() => {});
      addToast('success', 'Request Resolved', 'Customer table request marked completed.');
    } catch (err: unknown) {
      addToast('error', 'Update Failed', err instanceof Error ? err.message : 'Error resolving request');
    } finally {
      setProcessingId(null);
    }
  };

  const handleServeOrder = async (orderId: string, orderNumber: string, tableNumber: number) => {
    if (!token) return;
    setProcessingId(orderId);
    try {
      await serveOrderApi(token, orderId);
      // Reload tables
      await loadData();
      addToast('success', `Order #${orderNumber} Served`, `Delivered to Table #${tableNumber}.`);
    } catch (err: unknown) {
      addToast('error', 'Failed to Serve Order', err instanceof Error ? err.message : 'Error serving order');
    } finally {
      setProcessingId(null);
    }
  };

  // Ready orders across floor
  const readyOrdersList: Array<{
    orderId: string;
    orderNumber: string;
    tableNumber: number;
    section: string;
    total: number;
    createdAt: string;
  }> = [];

  tables.forEach((t) => {
    t.activeOrders.forEach((o) => {
      if (o.status === 'READY') {
        readyOrdersList.push({
          orderId: o.id,
          orderNumber: o.orderNumber,
          tableNumber: t.tableNumber,
          section: t.section,
          total: o.total,
          createdAt: o.createdAt,
        });
      }
    });
  });

  return (
    <div className="space-y-6">
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0f1117] border border-[#1b1e28] shadow-card-dark">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ff6200] to-[#d94800] flex items-center justify-center text-white shadow-glow-orange shrink-0">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                Waiter Station & Floor Service
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-orange-500/10 text-[#ff6200] border border-[#ff6200]/25">
                Version 7.0 Live
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Assigned floor seating, live kitchen dispatch readiness, and real-time customer assistance requests.
            </p>
          </div>
        </div>

        {/* Action Controls & Real-Time Connection Indicator */}
        <div className="flex items-center gap-2.5 flex-wrap">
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

          <button
            onClick={() => setAssignedOnly((prev) => !prev)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              assignedOnly
                ? 'bg-[#ff6200] border-[#ff6200] text-white shadow-glow-orange-sm'
                : 'bg-[#161822] text-neutral-300 hover:text-white border-[#242738]'
            }`}
          >
            {assignedOnly ? 'Showing My Assigned Tables' : 'Showing All Floor Tables'}
          </button>

          <button
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 bg-[#161822] hover:bg-[#1e212f] border border-[#232737] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Waiter Station Telemetry Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#11131a] border border-[#1d202b] shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">Assigned Tables</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-white">
              {stats ? stats.myAssignedTablesCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-neutral-500">Your Station</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#11131a] border border-[#1d202b] shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">Occupied Floor</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-orange-400">
              {stats ? stats.totalOccupiedCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-orange-500/70">Dining Active</span>
          </div>
        </div>

        {/* Pending Customer Requests */}
        <div
          className={`p-4 rounded-xl bg-[#11131a] border shadow-card-dark ${
            requests.length > 0 ? 'border-amber-500/50 bg-amber-950/15' : 'border-[#1d202b]'
          }`}
        >
          <p className="text-[10px] uppercase font-mono tracking-wider text-amber-400">Guest Assistance</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-amber-300">
              {requests.length}
            </span>
            <span className="text-[10px] font-mono text-amber-400/80">Pending Call</span>
          </div>
        </div>

        {/* Ready-to-Serve Orders */}
        <div
          className={`p-4 rounded-xl bg-[#11131a] border shadow-card-dark ${
            readyOrdersList.length > 0
              ? 'border-sky-500/50 bg-sky-950/20 shadow-sky-950/30'
              : 'border-[#1d202b]'
          }`}
        >
          <p className="text-[10px] uppercase font-mono tracking-wider text-sky-400">Ready to Serve</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-sky-400 animate-pulse">
              {readyOrdersList.length}
            </span>
            <span className="text-[10px] font-mono text-sky-400/80">Plated on Pass</span>
          </div>
        </div>
      </div>

      {/* 3. Navigation View Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1b1e28] pb-3">
        <button
          onClick={() => setActiveTab('tables')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'tables'
              ? 'bg-[#ff6200] text-white shadow-glow-orange'
              : 'bg-[#141620] text-neutral-400 hover:text-white border border-[#202330]'
          }`}
        >
          <span>Floor Tables</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/20 text-white">
            {tables.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'requests'
              ? 'bg-amber-600 text-white shadow-glow-orange'
              : requests.length > 0
              ? 'bg-amber-950/40 text-amber-300 border border-amber-500/40 animate-pulse'
              : 'bg-[#141620] text-neutral-400 hover:text-white border border-[#202330]'
          }`}
        >
          <span>Assistance Requests</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/20 text-white">
            {requests.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('ready')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'ready'
              ? 'bg-sky-600 text-white shadow-glow-sky'
              : readyOrdersList.length > 0
              ? 'bg-sky-950/40 text-sky-300 border border-sky-500/40 animate-pulse'
              : 'bg-[#141620] text-neutral-400 hover:text-white border border-[#202330]'
          }`}
        >
          <span>Ready to Serve</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/20 text-white">
            {readyOrdersList.length}
          </span>
        </button>
      </div>

      {/* 4. Main Views */}
      {isLoading ? (
        <div className="min-h-[300px] rounded-2xl bg-[#0f1117] border border-[#1b1e28] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200] animate-pulse mb-3">
            <UtensilsCrossed className="w-6 h-6 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-white">Syncing Floor Station...</p>
        </div>
      ) : activeTab === 'requests' ? (
        /* Requests Queue Tab */
        <div className="space-y-3">
          {requests.length === 0 ? (
            <div className="min-h-[260px] rounded-2xl bg-[#0f1117] border border-[#1b1e28] flex flex-col items-center justify-center p-8 text-center text-neutral-400">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
              <h3 className="text-base font-bold text-white">All Table Requests Resolved</h3>
              <p className="text-xs text-neutral-500 mt-1">No active customer calls or water requests on the floor.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {requests.map((req) => {
                const config = REQUEST_TYPE_CONFIG[req.requestType] || REQUEST_TYPE_CONFIG.CALL_WAITER;
                const Icon = config.icon;
                const isPending = req.status === 'PENDING';

                return (
                  <div
                    key={req.id}
                    className={`p-4 rounded-2xl bg-[#0f1118] border transition flex flex-col justify-between shadow-card-dark ${
                      isPending
                        ? 'border-amber-500/50 shadow-amber-950/20 shadow-lg'
                        : 'border-sky-500/40 bg-[#0f131a]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-[#1d202d]">
                        <span className="px-2.5 py-0.5 rounded-lg bg-white text-black font-mono font-black text-xs">
                          Table #{req.tableNumber}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-400">{req.section}</span>
                      </div>

                      <div className="flex items-center gap-3 my-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.color} bg-black/40 border border-white/5`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white leading-tight">{config.label}</h4>
                          <p className="text-[10px] text-neutral-400 font-mono mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-neutral-500" />
                            {req.elapsedMinutes}m ago
                          </p>
                        </div>
                      </div>

                      {req.notes && (
                        <div className="p-2.5 rounded-xl bg-black/40 border border-[#1f2231] text-xs text-neutral-300 italic mb-3">
                          "{req.notes}"
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="pt-2 border-t border-[#1d202d] flex items-center gap-2">
                      {isPending ? (
                        <button
                          onClick={() => handleAcknowledgeRequest(req.id)}
                          disabled={processingId === req.id}
                          className="flex-1 py-2 px-3 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 transition shadow-glow-orange-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <span>Acknowledge 🏃</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono font-bold text-sky-400 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          Acknowledged
                        </span>
                      )}

                      <button
                        onClick={() => handleResolveRequest(req.id)}
                        disabled={processingId === req.id}
                        className="py-2 px-3 rounded-xl text-xs font-bold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-500/40 transition flex items-center gap-1 disabled:opacity-50"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Done</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : activeTab === 'ready' ? (
        /* Ready to Serve Tab */
        <div className="space-y-3">
          {readyOrdersList.length === 0 ? (
            <div className="min-h-[260px] rounded-2xl bg-[#0f1117] border border-[#1b1e28] flex flex-col items-center justify-center p-8 text-center text-neutral-400">
              <CheckCircle2 className="w-8 h-8 text-sky-400 mb-2" />
              <h3 className="text-base font-bold text-white">No Orders Waiting on Pass</h3>
              <p className="text-xs text-neutral-500 mt-1">When kitchen chefs plate dishes, tickets will appear here for pickup.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {readyOrdersList.map((ro) => (
                <div
                  key={ro.orderId}
                  className="p-4 rounded-2xl bg-[#0d121c] border border-sky-500/50 shadow-2xl flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#1b2333]">
                    <span className="px-2.5 py-1 rounded-xl bg-sky-500 text-black font-mono font-black text-xs">
                      Table #{ro.tableNumber}
                    </span>
                    <span className="font-mono text-xs font-bold text-sky-300">
                      {ro.orderNumber}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-mono text-neutral-400 block mb-1">
                      Section: <strong className="text-white">{ro.section}</strong>
                    </span>
                    <div className="p-2.5 rounded-xl bg-sky-950/40 border border-sky-500/30 text-sky-200 text-xs font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sky-400" />
                      <span>Plated & Ready for Delivery</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleServeOrder(ro.orderId, ro.orderNumber, ro.tableNumber)}
                    disabled={processingId === ro.orderId}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 transition shadow-glow-sky flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <span>Mark as Served to Table ✓</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Floor Tables Overview Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tables.map((table) => {
            const hasPendingRequests = table.pendingRequests.length > 0;
            const hasReadyOrders = table.activeOrders.some((o) => o.status === 'READY');

            return (
              <div
                key={table.id}
                className={`p-4 rounded-2xl bg-[#0f1118] border transition flex flex-col justify-between shadow-card-dark ${
                  hasReadyOrders
                    ? 'border-sky-500/60 shadow-sky-950/30 shadow-lg'
                    : hasPendingRequests
                    ? 'border-amber-500/60 shadow-amber-950/20'
                    : 'border-[#1b1e28]'
                }`}
              >
                {/* Table Header */}
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-[#1b1e28]">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-xl bg-white text-black font-mono font-black text-xs">
                        #{table.tableNumber}
                      </span>
                      <span className="text-xs font-bold text-white">{table.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-400">{table.section}</span>
                  </div>

                  {/* Seating and Server details */}
                  <div className="flex items-center justify-between my-2.5 text-[11px] font-mono text-neutral-400">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3 text-neutral-500" />
                      {table.currentGuestCount}/{table.capacity} guests
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        table.status === 'OCCUPIED'
                          ? 'bg-[#ff6200]/20 text-[#ff771f] border border-[#ff6200]/30'
                          : table.status === 'AVAILABLE'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/30'
                          : 'bg-neutral-800 text-neutral-300'
                      }`}
                    >
                      {table.status}
                    </span>
                  </div>

                  {/* Active Assistance Alerts for Table */}
                  {hasPendingRequests && (
                    <div className="my-2 p-2 rounded-xl bg-amber-950/40 border border-amber-500/40 space-y-1">
                      {table.pendingRequests.map((pr) => (
                        <div key={pr.id} className="text-xs flex items-center justify-between text-amber-200">
                          <span className="flex items-center gap-1 font-semibold">
                            <BellRing className="w-3 h-3 text-amber-400" />
                            {pr.requestType.replace('_', ' ')}
                          </span>
                          <button
                            onClick={() => handleResolveRequest(pr.id)}
                            className="text-[10px] font-mono underline hover:text-white"
                          >
                            Clear ✓
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Active Kitchen Orders */}
                  <div className="my-2.5 space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                      Active Orders ({table.activeOrders.length})
                    </span>
                    {table.activeOrders.length === 0 ? (
                      <p className="text-[11px] text-neutral-500 italic">No active orders</p>
                    ) : (
                      table.activeOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-2 rounded-xl bg-[#141620] border border-[#212433] flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-mono font-bold text-white">{ord.orderNumber}</span>
                            <span className="text-[10px] text-neutral-400 ml-1.5">
                              ({ord.itemCount} items)
                            </span>
                          </div>

                          {ord.status === 'READY' ? (
                            <button
                              onClick={() => handleServeOrder(ord.id, ord.orderNumber, table.tableNumber)}
                              className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-sky-600 hover:bg-sky-500 text-white transition animate-pulse"
                            >
                              Serve Now ✓
                            </button>
                          ) : (
                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold uppercase ${
                                ord.status === 'PREPARING'
                                  ? 'bg-[#ff6200]/20 text-[#ff771f]'
                                  : ord.status === 'ACCEPTED'
                                  ? 'bg-amber-950 text-amber-300'
                                  : 'bg-emerald-950 text-emerald-300'
                              }`}
                            >
                              {ord.status}
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#1b1e28] text-[10px] font-mono text-neutral-500 flex items-center justify-between">
                  <span>Server: {table.assignedWaiterName || 'Unassigned'}</span>
                  <span>{table.activeOrderId ? 'Bill Active' : 'No Bill'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Toast Notifications */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
