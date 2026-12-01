import React from 'react';
import {
  Users,
  Edit2,
  Trash2,
  Clock,
  Layers,
  QrCode,
} from 'lucide-react';
import { RestaurantTable, TableStatus } from '../../types/table';

interface InteractiveFloorPlanProps {
  tables: RestaurantTable[];
  onEditTable: (table: RestaurantTable) => void;
  onDeleteTable: (table: RestaurantTable) => void;
  onQuickStatusChange: (table: RestaurantTable, newStatus: TableStatus) => void;
  onViewQrCode?: (table: RestaurantTable) => void;
  canManage: boolean; // ADMIN or MANAGER
}

const SECTION_METADATA = [
  { key: 'MAIN_DINING', title: 'Main Dining Room', icon: '🍷', color: 'border-orange-500/30' },
  { key: 'PATIO', title: 'Open-Air Patio Terrace', icon: '🌿', color: 'border-emerald-500/30' },
  { key: 'VIP_LOUNGE', title: 'VIP Salon & Booths', icon: '👑', color: 'border-purple-500/30' },
  { key: 'BAR', title: 'Cocktail Bar & High Tops', icon: '🍸', color: 'border-amber-500/30' },
];

export const InteractiveFloorPlan: React.FC<InteractiveFloorPlanProps> = ({
  tables,
  onEditTable,
  onDeleteTable,
  onQuickStatusChange,
  onViewQrCode,
  canManage,
}) => {
  const statusStyles: Record<TableStatus, { card: string; badge: string; dot: string; label: string }> = {
    AVAILABLE: {
      card: 'border-emerald-500/30 hover:border-emerald-500/60 bg-[#0f1513]',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      dot: 'bg-emerald-400',
      label: 'Available',
    },
    OCCUPIED: {
      card: 'border-[#ff6200]/60 bg-[#1c140e] shadow-glow-orange-sm',
      badge: 'bg-[#ff620020] text-[#ff771f] border-[#ff620050]',
      dot: 'bg-[#ff6200] animate-pulse',
      label: 'Occupied',
    },
    RESERVED: {
      card: 'border-amber-500/40 hover:border-amber-500/70 bg-[#17140f]',
      badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      dot: 'bg-amber-400',
      label: 'Reserved',
    },
    CLEANING: {
      card: 'border-sky-500/40 hover:border-sky-500/70 bg-[#0f141a]',
      badge: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
      dot: 'bg-sky-400',
      label: 'Cleaning',
    },
  };

  const nextStatusCycle: Record<TableStatus, TableStatus> = {
    AVAILABLE: 'OCCUPIED',
    OCCUPIED: 'CLEANING',
    CLEANING: 'AVAILABLE',
    RESERVED: 'OCCUPIED',
  };

  return (
    <div className="space-y-8">
      {SECTION_METADATA.map((section) => {
        const sectionTables = tables.filter((t) => t.section === section.key);

        return (
          <div
            key={section.key}
            className="p-5 rounded-2xl bg-[#10121a] border border-[#1e212d] shadow-card-dark"
          >
            {/* Section Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#1b1e2a] mb-5">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">{section.icon}</span>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                    {section.title}
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#171924] text-neutral-400 border border-[#262939]">
                      {sectionTables.length} Tables
                    </span>
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Floor layout section • Real-time seating occupancy
                  </p>
                </div>
              </div>

              <div className="text-right text-[11px] font-mono text-neutral-400">
                <span className="text-white font-bold">
                  {sectionTables.filter((t) => t.status === 'OCCUPIED').length} / {sectionTables.length}
                </span>{' '}
                Occupied
              </div>
            </div>

            {/* Tables Grid within Section */}
            {sectionTables.length === 0 ? (
              <div className="py-8 text-center text-xs text-neutral-500 font-mono">
                No tables configured in {section.title}.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {sectionTables.map((table) => {
                  const style = statusStyles[table.status];
                  const isRound = table.shape === 'ROUND';

                  return (
                    <div
                      key={table.id}
                      className={`relative p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between group ${
                        style.card
                      } ${isRound ? 'rounded-3xl' : ''}`}
                    >
                      {/* Top Row: Table Number & Status Toggle */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-base font-extrabold text-white font-mono tracking-tight">
                              T-{table.tableNumber.toString().padStart(2, '0')}
                            </span>
                            {table.name && table.name !== `Table ${table.tableNumber}` && (
                              <span className="text-[10px] text-neutral-400 truncate max-w-[90px]">
                                ({table.name})
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-neutral-400 flex items-center gap-1 font-mono mt-0.5">
                            <Layers className="w-3 h-3 text-neutral-500" />
                            {table.shape.toLowerCase()}
                          </span>
                        </div>

                        {/* Interactive Status Pill */}
                        <button
                          onClick={() => onQuickStatusChange(table, nextStatusCycle[table.status])}
                          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold tracking-wider uppercase transition hover:scale-105 ${style.badge}`}
                          title={`Click to cycle status to ${nextStatusCycle[table.status]}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                          {style.label}
                        </button>
                      </div>

                      {/* Middle: Capacity, Guests, Waiter, Active Order */}
                      <div className="my-3 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-neutral-300">
                          <span className="flex items-center gap-1 text-[11px] text-neutral-400">
                            <Users className="w-3.5 h-3.5 text-neutral-500" />
                            Party Capacity:
                          </span>
                          <span className="font-mono font-bold text-white">
                            {table.status === 'OCCUPIED'
                              ? `${table.currentGuestCount || table.capacity} / ${table.capacity}`
                              : `${table.capacity} Seats`}
                          </span>
                        </div>

                        {/* Waiter assigned */}
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-neutral-400">Server:</span>
                          <span className="font-mono font-medium text-[#ff8533] truncate max-w-[120px]">
                            {table.assignedWaiter
                              ? `${table.assignedWaiter.firstName} ${table.assignedWaiter.lastName[0]}.`
                              : 'Unassigned'}
                          </span>
                        </div>

                        {/* Active order badge */}
                        {table.activeOrderId && (
                          <div className="p-1.5 rounded-lg bg-black/40 border border-[#ff6200]/30 flex items-center justify-between text-[10px] font-mono">
                            <span className="text-neutral-400">Order:</span>
                            <span className="text-[#ff771f] font-bold">{table.activeOrderId}</span>
                          </div>
                        )}

                        {/* Reservation note */}
                        {table.reservationNotes && table.status === 'RESERVED' && (
                          <div className="p-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[10px] text-amber-200 truncate">
                            <span className="font-semibold block text-amber-300">Note:</span>
                            {table.reservationNotes}
                          </div>
                        )}
                      </div>

                      {/* Bottom Action Footer */}
                      <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px]">
                        <span className="text-neutral-500 font-mono">
                          {table.status === 'OCCUPIED' ? (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Active
                            </span>
                          ) : (
                            'Ready'
                          )}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onViewQrCode?.(table)}
                            className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-[#ff6200] hover:bg-[#ff6200]/10 transition"
                            title="Table QR Code & Customer Menu"
                          >
                            <QrCode className="w-3 h-3" />
                          </button>

                          <button
                            onClick={() => onEditTable(table)}
                            className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-white hover:bg-[#ff6200] transition"
                            title="Edit Table Details & Waiter"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>

                          {canManage && (
                            <button
                              onClick={() => onDeleteTable(table)}
                              className="p-1.5 rounded-lg bg-[#181a24] text-neutral-400 hover:text-rose-400 hover:bg-rose-500/20 transition"
                              title="Delete Table from Floor"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
