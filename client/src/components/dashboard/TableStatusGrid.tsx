import React from 'react';
import { SquareDashedBottomCode, Users, Clock } from 'lucide-react';
import { TableSummary, TableStatus } from '../../types/restaurant';

interface TableStatusGridProps {
  tables: TableSummary[];
  totalCapacity?: number;
}

export const TableStatusGrid: React.FC<TableStatusGridProps> = ({ tables }) => {
  const statusStyles: Record<TableStatus, { border: string; bg: string; dot: string; label: string }> = {
    available: {
      border: 'border-[#222532]',
      bg: 'bg-[#12141c]',
      dot: 'bg-emerald-400',
      label: 'Available',
    },
    occupied: {
      border: 'border-[#ff6200]/50 shadow-glow-orange-sm',
      bg: 'bg-[#1a1714]',
      dot: 'bg-[#ff6200] animate-pulse',
      label: 'Occupied',
    },
    reserved: {
      border: 'border-amber-500/40',
      bg: 'bg-[#1a1813]',
      dot: 'bg-amber-400',
      label: 'Reserved',
    },
    cleaning: {
      border: 'border-sky-500/40',
      bg: 'bg-[#11161d]',
      dot: 'bg-sky-400',
      label: 'Cleaning',
    },
  };

  const occupiedCount = tables.filter((t) => t.status === 'occupied').length;
  const availableCount = tables.filter((t) => t.status === 'available').length;
  const reservedCount = tables.filter((t) => t.status === 'reserved').length;
  const occupancyPercentage = Math.round((occupiedCount / tables.length) * 100);

  return (
    <div className="p-6 rounded-2xl bg-[#12141c] border border-[#202330] shadow-card-dark">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1b1e29]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <SquareDashedBottomCode className="w-4 h-4 text-[#ff6200]" />
              Active Dining Floor (12 Tables)
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#ff620015] text-[#ff8533] border border-[#ff620035]">
              {occupancyPercentage}% Occupied
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Real-time seating occupancy and turnaround monitors
          </p>
        </div>

        {/* Legend */}
        <div className="hidden sm:flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1.5 text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-[#ff6200]" />
            Occupied ({occupiedCount})
          </span>
          <span className="flex items-center gap-1.5 text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Available ({availableCount})
          </span>
          <span className="flex items-center gap-1.5 text-neutral-300">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            Reserved ({reservedCount})
          </span>
        </div>
      </div>

      {/* Occupancy Progress Bar */}
      <div className="my-4">
        <div className="flex justify-between text-xs font-mono text-neutral-400 mb-1.5">
          <span>Floor Capacity Utilization</span>
          <span className="text-white font-semibold">
            {occupiedCount} / {tables.length} tables active
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#1e212d] overflow-hidden flex">
          <div
            className="h-full bg-[#ff6200] transition-all duration-500"
            style={{ width: `${occupancyPercentage}%` }}
          />
          <div
            className="h-full bg-amber-400/80 transition-all duration-500"
            style={{ width: `${(reservedCount / tables.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Grid of Tables */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-4">
        {tables.map((table) => {
          const style = statusStyles[table.status];

          return (
            <div
              key={table.tableNumber}
              className={`p-3 rounded-xl border ${style.border} ${style.bg} transition-all hover:scale-[1.02] flex flex-col justify-between h-24`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white font-mono">
                  T-{table.tableNumber.toString().padStart(2, '0')}
                </span>
                <span className={`w-2 h-2 rounded-full ${style.dot}`} />
              </div>

              <div className="text-[11px] text-neutral-300">
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3 text-neutral-400" />
                  <span>
                    {table.status === 'occupied' ? `${table.guestCount} / ${table.capacity}` : `${table.capacity} Seats`}
                  </span>
                </div>
                {table.occupiedSince && (
                  <div className="flex items-center gap-1 text-[10px] text-neutral-400 mt-0.5 font-mono">
                    <Clock className="w-2.5 h-2.5 text-[#ff8533]" />
                    <span>{table.occupiedSince}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[10px]">
                <span className="capitalize font-medium text-neutral-400">{style.label}</span>
                {table.serverName && (
                  <span className="text-[#ff8533] font-mono">{table.serverName}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
