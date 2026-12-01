import React from 'react';
import { Users, Edit2, Trash2, QrCode } from 'lucide-react';
import { RestaurantTable, TableStatus } from '../../types/table';
import { Badge } from '../common/Badge';

interface TableViewListProps {
  tables: RestaurantTable[];
  onEditTable: (table: RestaurantTable) => void;
  onDeleteTable: (table: RestaurantTable) => void;
  onQuickStatusChange: (table: RestaurantTable, newStatus: TableStatus) => void;
  onViewQrCode?: (table: RestaurantTable) => void;
  canManage: boolean;
}

export const TableViewList: React.FC<TableViewListProps> = ({
  tables,
  onEditTable,
  onDeleteTable,
  onQuickStatusChange,
  onViewQrCode,
  canManage,
}) => {
  const statusVariantMap: Record<TableStatus, 'green' | 'orange' | 'amber' | 'blue'> = {
    AVAILABLE: 'green',
    OCCUPIED: 'orange',
    RESERVED: 'amber',
    CLEANING: 'blue',
  };

  const nextStatusCycle: Record<TableStatus, TableStatus> = {
    AVAILABLE: 'OCCUPIED',
    OCCUPIED: 'CLEANING',
    CLEANING: 'AVAILABLE',
    RESERVED: 'OCCUPIED',
  };

  return (
    <div className="p-6 rounded-2xl bg-[#12141c] border border-[#202330] shadow-card-dark overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#1b1e29] text-neutral-400 font-mono uppercase text-[10px] tracking-wider">
            <th className="pb-3 pl-2">Table #</th>
            <th className="pb-3">Name / Label</th>
            <th className="pb-3">Section</th>
            <th className="pb-3">Capacity</th>
            <th className="pb-3">Status</th>
            <th className="pb-3">Assigned Waiter</th>
            <th className="pb-3">Active Order</th>
            <th className="pb-3 pr-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#171922]">
          {tables.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-8 text-center text-neutral-500 font-mono">
                No tables found matching criteria.
              </td>
            </tr>
          ) : (
            tables.map((table) => {
              return (
                <tr key={table.id} className="hover:bg-[#161823] transition-colors group">
                  <td className="py-3.5 pl-2 font-mono font-bold text-white text-sm">
                    T-{table.tableNumber.toString().padStart(2, '0')}
                  </td>
                  <td className="py-3.5 text-neutral-200 font-medium">
                    {table.name || `Table ${table.tableNumber}`}
                  </td>
                  <td className="py-3.5">
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#181a24] text-neutral-300 border border-[#252837]">
                      {table.section.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 font-mono text-neutral-200">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{table.capacity} guests</span>
                    </div>
                  </td>
                  <td className="py-3.5">
                    <button
                      onClick={() => onQuickStatusChange(table, nextStatusCycle[table.status])}
                      title={`Click to cycle to ${nextStatusCycle[table.status]}`}
                    >
                      <Badge variant={statusVariantMap[table.status]} dot={table.status === 'OCCUPIED'}>
                        {table.status}
                      </Badge>
                    </button>
                  </td>
                  <td className="py-3.5 font-mono text-neutral-300">
                    {table.assignedWaiter ? (
                      <span className="text-[#ff8533]">
                        {table.assignedWaiter.firstName} {table.assignedWaiter.lastName} ({table.assignedWaiter.employeeId})
                      </span>
                    ) : (
                      <span className="text-neutral-500">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 font-mono text-[11px]">
                    {table.activeOrderId ? (
                      <span className="text-[#ff771f] font-bold bg-[#ff620015] px-2 py-0.5 rounded border border-[#ff620035]">
                        {table.activeOrderId}
                      </span>
                    ) : (
                      <span className="text-neutral-500">—</span>
                    )}
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => onViewQrCode?.(table)}
                        className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-[#ff6200] hover:bg-[#ff6200]/10 transition"
                        title="View Table QR Code"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onEditTable(table)}
                        className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-white hover:bg-[#ff6200] transition"
                        title="Edit Table"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {canManage && (
                        <button
                          onClick={() => onDeleteTable(table)}
                          className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-rose-400 hover:bg-rose-500/20 transition"
                          title="Delete Table"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
