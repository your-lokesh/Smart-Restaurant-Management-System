import React, { useState } from 'react';
import { Clock, Search, Eye, Utensils, CheckCircle } from 'lucide-react';
import { Order, OrderStatus } from '../../types/restaurant';
import { Badge } from '../common/Badge';

interface RecentOrdersTableProps {
  orders: Order[];
}

export const RecentOrdersTable: React.FC<RecentOrdersTableProps> = ({ orders }) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const statusVariantMap: Record<OrderStatus, 'orange' | 'amber' | 'blue' | 'green' | 'neutral' | 'danger'> = {
    pending: 'amber',
    preparing: 'orange',
    ready: 'blue',
    served: 'green',
    paid: 'neutral',
    cancelled: 'danger',
  };

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.tableNumber > 0 ? `table ${order.tableNumber}` : 'takeaway').includes(
        searchQuery.toLowerCase()
      );
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="p-6 rounded-2xl bg-[#12141c] border border-[#202330] shadow-card-dark">
      {/* Table Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#1b1e29]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Utensils className="w-4 h-4 text-[#ff6200]" />
              Recent Orders & Dispatch
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#181a24] text-neutral-300 border border-[#272a39]">
              {orders.length} in queue
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Live orders stream with prep status, guest tables, and ticket totals
          </p>
        </div>

        {/* Filter Badges & Search */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search ticket, table..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#0e1015] border border-[#202330] text-xs text-white placeholder-neutral-500 rounded-xl pl-8 pr-3 py-1.5 focus:outline-none focus:border-[#ff6200] transition"
            />
          </div>

          {/* Status Filter buttons */}
          <div className="flex items-center rounded-xl bg-[#0e1015] p-1 border border-[#1f222e] overflow-x-auto">
            {['all', 'preparing', 'ready', 'served', 'pending'].map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition ${
                  selectedStatus === st
                    ? 'bg-[#ff6200] text-white shadow-glow-orange-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table Element */}
      <div className="overflow-x-auto mt-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#1b1e29] text-neutral-400 font-mono uppercase text-[10px] tracking-wider">
              <th className="pb-3 pl-2">Ticket #</th>
              <th className="pb-3">Table / Channel</th>
              <th className="pb-3">Customer</th>
              <th className="pb-3">Items Ordered</th>
              <th className="pb-3">Total Amount</th>
              <th className="pb-3">Order Status</th>
              <th className="pb-3">Time</th>
              <th className="pb-3 pr-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171922]">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-neutral-500">
                  No orders found matching filter criteria.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const isTakeaway = order.tableNumber === 0;

                return (
                  <tr
                    key={order.id}
                    className="hover:bg-[#161823] transition-colors group cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    {/* Ticket */}
                    <td className="py-3.5 pl-2 font-mono font-bold text-white group-hover:text-[#ff771f] transition">
                      {order.orderNumber}
                    </td>

                    {/* Table / Channel */}
                    <td className="py-3.5">
                      {isTakeaway ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#1d1f2b] text-neutral-300 font-mono text-[11px] border border-[#2b2e40]">
                          Takeaway
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#ff620015] text-[#ff8533] font-mono text-[11px] font-semibold border border-[#ff620035]">
                          Table {order.tableNumber}
                        </span>
                      )}
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 text-neutral-200 font-medium">
                      {order.customerName}
                    </td>

                    {/* Items */}
                    <td className="py-3.5 max-w-[220px]">
                      <span className="text-neutral-300 truncate block">
                        {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 font-mono font-bold text-white">
                      ${order.finalAmount.toFixed(2)}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5">
                      <Badge variant={statusVariantMap[order.status]} dot={order.status === 'preparing'}>
                        {order.status}
                      </Badge>
                    </td>

                    {/* Time */}
                    <td className="py-3.5 text-neutral-400 font-mono text-[11px]">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-neutral-500" />
                        {order.createdAt}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 pr-2 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrder(order);
                        }}
                        className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-white hover:bg-[#ff6200] transition"
                        title="View Ticket Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#14161f] border border-[#272a39] w-full max-w-lg rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
              <div>
                <span className="text-[10px] font-mono text-[#ff8533] uppercase">Order Details</span>
                <h3 className="text-xl font-bold text-white font-mono">{selectedOrder.orderNumber}</h3>
              </div>
              <Badge variant={statusVariantMap[selectedOrder.status]} dot>
                {selectedOrder.status}
              </Badge>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#0e1015] border border-[#1f222d]">
                <div>
                  <span className="text-neutral-400 block">Customer</span>
                  <span className="text-white font-semibold">{selectedOrder.customerName}</span>
                </div>
                <div>
                  <span className="text-neutral-400 block">Table Assignment</span>
                  <span className="text-[#ff8533] font-semibold font-mono">
                    {selectedOrder.tableNumber > 0 ? `Table ${selectedOrder.tableNumber}` : 'Takeaway Pickup'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-neutral-300 uppercase font-mono text-[10px] tracking-wider mb-2">
                  Itemized Order Breakdown
                </h4>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {selectedOrder.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-[#191b26] border border-[#252837]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#ff6200]">{item.quantity}x</span>
                        <span className="text-white">{item.name}</span>
                        <span className="text-[10px] text-neutral-400">({item.category})</span>
                      </div>
                      <span className="font-mono text-neutral-300 font-semibold">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="p-3 rounded-lg bg-[#191b26] border border-[#282b3d] text-amber-300">
                  <span className="text-[10px] font-bold uppercase block text-neutral-400">Kitchen Note:</span>
                  <p className="italic">{selectedOrder.notes}</p>
                </div>
              )}

              <div className="pt-3 border-t border-[#222533] space-y-1 text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal</span>
                  <span className="font-mono">${selectedOrder.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Tax (8%)</span>
                  <span className="font-mono">${selectedOrder.taxAmount.toFixed(2)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span className="font-mono">-${selectedOrder.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-[#222533]">
                  <span>Total Amount</span>
                  <span className="font-mono text-[#ff8533]">${selectedOrder.finalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl bg-[#1e212d] hover:bg-[#282c3c] text-neutral-300 text-xs font-semibold transition"
              >
                Close Ticket
              </button>
              <button
                onClick={() => {
                  alert(`Order ${selectedOrder.orderNumber} sent to Kitchen Display System (v2 preview)`);
                  setSelectedOrder(null);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white text-xs font-semibold shadow-glow-orange-sm transition"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                Dispatch to KDS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
