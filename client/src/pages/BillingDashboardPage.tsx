import React, { useState, useEffect, useCallback } from 'react';
import {
  Receipt,
  CreditCard,
  Banknote,
  QrCode,
  Search,
  RefreshCw,
  Eye,
  Clock,
  TrendingUp,
  FileText,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { BillDTO, BillableOrderDTO, BillingStatsDTO } from '../types/billing';
import {
  fetchBillableOrdersApi,
  fetchBillingHistoryApi,
  fetchBillingStatsApi,
} from '../api/billing';
import { GenerateBillModal } from '../components/billing/GenerateBillModal';
import { PaymentModal } from '../components/billing/PaymentModal';
import { InvoiceViewModal } from '../components/billing/InvoiceViewModal';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';

export const BillingDashboardPage: React.FC = () => {
  const { token } = useAuth();

  const [activeTab, setActiveTab] = useState<'checkout' | 'history'>('checkout');
  const [billableOrders, setBillableOrders] = useState<BillableOrderDTO[]>([]);
  const [pendingBills, setPendingBills] = useState<BillDTO[]>([]);
  const [historyBills, setHistoryBills] = useState<BillDTO[]>([]);
  const [historyTotal, setHistoryTotal] = useState<number>(0);
  const [stats, setStats] = useState<BillingStatsDTO | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSocketConnected, setIsSocketConnected] = useState<boolean>(false);

  // History filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>('');

  // Modals state
  const [selectedBillForInvoice, setSelectedBillForInvoice] = useState<BillDTO | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState<boolean>(false);

  const [selectedBillForPayment, setSelectedBillForPayment] = useState<BillDTO | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);

  const [selectedOrderForBill, setSelectedOrderForBill] = useState<BillableOrderDTO | null>(null);
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState<boolean>(false);

  // Load all data
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [ordersRes, pendingRes, statsRes] = await Promise.all([
        fetchBillableOrdersApi(token),
        fetchBillingHistoryApi({ status: 'PENDING', limit: 50 }, token),
        fetchBillingStatsApi(token),
      ]);

      setBillableOrders(ordersRes);
      setPendingBills(pendingRes.bills);
      setStats(statsRes);

      // If on history tab, also load full history
      if (activeTab === 'history') {
        const histRes = await fetchBillingHistoryApi(
          {
            search: searchQuery || undefined,
            status: statusFilter || undefined,
            paymentMethod: paymentMethodFilter || undefined,
            limit: 50,
          },
          token
        );
        setHistoryBills(histRes.bills);
        setHistoryTotal(histRes.total);
      }
    } catch (err) {
      console.error('Failed to load billing data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [token, activeTab, searchQuery, statusFilter, paymentMethodFilter]);

  // Initial load
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-time Socket.IO synchronization
  useEffect(() => {
    const socket = getSocket();
    setIsSocketConnected(socket.connected);

    const onConnect = () => setIsSocketConnected(true);
    const onDisconnect = () => setIsSocketConnected(false);

    const onBillCreated = () => {
      loadData();
    };

    const onPaymentDone = () => {
      loadData();
    };

    const onOrderStatus = () => {
      loadData();
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('billing:bill_created', onBillCreated);
    socket.on('billing:payment_completed', onPaymentDone);
    socket.on('order:status_updated', onOrderStatus);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('billing:bill_created', onBillCreated);
      socket.off('billing:payment_completed', onPaymentDone);
      socket.off('order:status_updated', onOrderStatus);
    };
  }, [loadData]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Telemetry / Shift Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Today Revenue */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Shift Revenue (INR)</span>
            <h3 className="text-2xl font-bold font-mono text-white mt-1">
              ₹{(stats?.todayRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
              <TrendingUp className="w-3 h-3" /> {stats?.paidBillsCount || 0} Bills Settled
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200]">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        {/* Cash Collected */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Cash Settlement</span>
            <h3 className="text-2xl font-bold font-mono text-emerald-400 mt-1">
              ₹{(stats?.cashRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-neutral-400 mt-1 block">Physical Drawer Balance</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Banknote className="w-6 h-6" />
          </div>
        </div>

        {/* Simulated UPI Collected */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Simulated UPI Total</span>
            <h3 className="text-2xl font-bold font-mono text-sky-400 mt-1">
              ₹{(stats?.simulatedUpiRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-amber-400 font-mono mt-1 block">* Sandbox Cashier Tested</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
            <QrCode className="w-6 h-6" />
          </div>
        </div>

        {/* Pending Settlement Count */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Pending Checkout</span>
            <h3 className="text-2xl font-bold font-mono text-[#ff6200] mt-1">
              {stats?.pendingBillsCount || 0} Invoices
            </h3>
            <span className="text-[10px] text-neutral-400 mt-1 block">
              {billableOrders.length} Unbilled Orders
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-6">
        {/* Navigation & Controls Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#1e2029]">
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#151722] p-1 rounded-xl border border-[#252837] text-xs">
              <button
                onClick={() => setActiveTab('checkout')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'checkout'
                    ? 'bg-[#ff6200] text-white shadow-glow-orange'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <CreditCard className="w-4 h-4" /> Active Checkouts & Billing ({pendingBills.length + billableOrders.length})
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'history'
                    ? 'bg-[#ff6200] text-white shadow-glow-orange'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <FileText className="w-4 h-4" /> Invoices & Settlement History ({historyTotal})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {/* Live Socket Status */}
            <div
              className={`px-3 py-1.5 rounded-xl border text-[11px] font-mono flex items-center gap-1.5 ${
                isSocketConnected
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}
            >
              {isSocketConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{isSocketConnected ? 'POS Gateway Live' : 'Reconnecting...'}</span>
            </div>

            <button
              onClick={loadData}
              disabled={isLoading}
              className="p-2 rounded-xl border border-[#232635] text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
            </button>
          </div>
        </div>

        {/* Tab 1: Active Checkouts */}
        {activeTab === 'checkout' && (
          <div className="space-y-8">
            {/* Section A: Unbilled Active Orders Ready for Invoice Generation */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#ff6200]" />
                    Unbilled Active Orders ({billableOrders.length})
                  </h4>
                  <p className="text-xs text-neutral-400">
                    Active dining orders that have not yet had a tax invoice generated
                  </p>
                </div>
              </div>

              {billableOrders.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#10121a] border border-[#1e202b] text-neutral-500 text-xs">
                  No unbilled active orders currently pending invoice generation.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {billableOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-4 rounded-xl bg-[#12141c] border border-[#20222f] hover:border-[#2f3244] transition-all flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-white">Table #{order.tableNumber}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700">
                            {order.section}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 space-y-0.5">
                          <p>Order: <strong className="text-neutral-200">#{order.orderNumber}</strong></p>
                          <p>Status: <span className="text-[#ff771f] font-semibold">{order.status}</span></p>
                          {order.customerName && <p>Guest: {order.customerName}</p>}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#1c1e28] flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-neutral-400 uppercase">Subtotal</span>
                          <p className="text-sm font-bold font-mono text-white">₹{order.subtotal.toFixed(2)}</p>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedOrderForBill(order);
                            setIsGenerateModalOpen(true);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ff6200] to-[#e05600] text-white text-xs font-semibold hover:from-[#ff771f] hover:to-[#eb610a] transition-all shadow-glow-orange flex items-center gap-1.5"
                        >
                          <Receipt className="w-3.5 h-3.5" /> Generate Bill
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section B: Active Generated Bills Awaiting Payment */}
            <div className="space-y-3 pt-4 border-t border-[#1c1e28]">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Pending Bills Awaiting Settlement ({pendingBills.length})
                  </h4>
                  <p className="text-xs text-neutral-400">
                    Generated tax invoices awaiting full or partial cash/UPI payment
                  </p>
                </div>
              </div>

              {pendingBills.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#10121a] border border-[#1e202b] text-neutral-500 text-xs">
                  All active bills have been fully settled. No pending collections.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pendingBills.map((bill) => (
                    <div
                      key={bill.id}
                      className="p-5 rounded-2xl bg-[#12141c] border border-amber-500/30 hover:border-amber-500/60 transition-all flex flex-col justify-between space-y-4 shadow-lg"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-white">
                            Table #{bill.tableNumber} • {bill.section}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold border ${
                              bill.status === 'PARTIALLY_PAID'
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                            }`}
                          >
                            {bill.status}
                          </span>
                        </div>
                        <div className="text-xs text-neutral-400 space-y-0.5 font-mono">
                          <p>Invoice: <strong className="text-white">{bill.invoiceNumber}</strong></p>
                          <p>Order: #{bill.orderNumber}</p>
                          {bill.isSplit && (
                            <p className="text-purple-300 font-sans text-[11px]">
                              Split across {bill.splitCount} diners
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#0e1017] border border-[#232635] space-y-1 text-xs font-mono">
                        <div className="flex justify-between text-neutral-400">
                          <span>Total Amount:</span>
                          <span>₹{bill.finalAmount.toFixed(2)}</span>
                        </div>
                        {bill.paidAmount > 0 && (
                          <div className="flex justify-between text-emerald-400">
                            <span>Paid So Far:</span>
                            <span>₹{bill.paidAmount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold text-sm text-[#ff6200] pt-1 border-t border-[#1d202b]">
                          <span>Balance Due:</span>
                          <span>₹{bill.balanceAmount.toFixed(2)}</span>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedBillForInvoice(bill);
                            setIsInvoiceModalOpen(true);
                          }}
                          className="p-2 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors"
                          title="View / Print Tax Invoice"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBillForPayment(bill);
                            setIsPaymentModalOpen(true);
                          }}
                          className="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 text-white text-xs font-semibold hover:from-emerald-500 hover:to-emerald-400 transition-all shadow-glow-emerald flex items-center justify-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Settle Due (₹{bill.balanceAmount.toFixed(2)})
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Invoices & History */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-3.5 rounded-xl bg-[#13151f] border border-[#202330]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search invoice number, order number, or guest..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0c0d12] border border-[#2a2d3c] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-[#0c0d12] border border-[#2a2d3c] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff6200]"
                >
                  <option value="">All Statuses</option>
                  <option value="PAID">PAID</option>
                  <option value="PARTIALLY_PAID">PARTIALLY PAID</option>
                  <option value="PENDING">PENDING</option>
                </select>

                <select
                  value={paymentMethodFilter}
                  onChange={(e) => setPaymentMethodFilter(e.target.value)}
                  className="bg-[#0c0d12] border border-[#2a2d3c] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff6200]"
                >
                  <option value="">All Payment Modes</option>
                  <option value="CASH">Cash</option>
                  <option value="SIMULATED_UPI">Simulated UPI</option>
                </select>
              </div>
            </div>

            {/* Invoices Data Table */}
            <div className="overflow-x-auto rounded-xl border border-[#20222f]">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#141620] text-neutral-400 uppercase font-mono text-[10px] border-b border-[#20222f]">
                  <tr>
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Date / Time</th>
                    <th className="py-3 px-4">Table & Section</th>
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4 text-right">Subtotal</th>
                    <th className="py-3 px-4 text-right">Total Payable</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Payment Methods</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1b1d28]">
                  {historyBills.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-neutral-500">
                        No invoice records matching criteria.
                      </td>
                    </tr>
                  ) : (
                    historyBills.map((b) => (
                      <tr key={b.id} className="hover:bg-[#12141c] transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-white">{b.invoiceNumber}</td>
                        <td className="py-3 px-4 text-neutral-400">
                          {new Date(b.createdAt).toLocaleDateString('en-IN')}{' '}
                          <span className="text-neutral-500 text-[10px]">
                            {new Date(b.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-neutral-300">
                          Table #{b.tableNumber} <span className="text-[10px] text-neutral-500">({b.section})</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-300">#{b.orderNumber}</td>
                        <td className="py-3 px-4 text-right font-mono text-neutral-400">₹{b.foodSubtotal.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white">₹{b.finalAmount.toFixed(2)}</td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold border ${
                              b.status === 'PAID'
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                : b.status === 'PARTIALLY_PAID'
                                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {b.payments.length > 0 ? (
                            <div className="flex items-center justify-center gap-1">
                              {b.payments.map((p) => (
                                <span
                                  key={p.id}
                                  className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                                    p.paymentMethod === 'SIMULATED_UPI'
                                      ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                  }`}
                                  title={`Ref: ${p.transactionRef} (₹${p.amount})`}
                                >
                                  {p.paymentMethod === 'SIMULATED_UPI' ? 'UPI' : 'CASH'}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] text-neutral-500 italic">None</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedBillForInvoice(b);
                              setIsInvoiceModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors"
                            title="View / Print Tax Invoice"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <GenerateBillModal
        order={selectedOrderForBill}
        isOpen={isGenerateModalOpen}
        onClose={() => {
          setIsGenerateModalOpen(false);
          setSelectedOrderForBill(null);
        }}
        onBillGenerated={loadData}
      />

      <PaymentModal
        bill={selectedBillForPayment}
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setSelectedBillForPayment(null);
        }}
        onPaymentSuccess={loadData}
      />

      <InvoiceViewModal
        bill={selectedBillForInvoice}
        isOpen={isInvoiceModalOpen}
        onClose={() => {
          setIsInvoiceModalOpen(false);
          setSelectedBillForInvoice(null);
        }}
        onOpenPayment={(bill) => {
          setSelectedBillForPayment(bill);
          setIsPaymentModalOpen(true);
        }}
      />
    </div>
  );
};
