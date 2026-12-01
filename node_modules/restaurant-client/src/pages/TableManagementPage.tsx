import React, { useState, useEffect, useCallback } from 'react';
import {
  SquareDashedBottomCode,
  Plus,
  Search,
  RefreshCw,
  LayoutGrid,
  List,
} from 'lucide-react';
import { InteractiveFloorPlan } from '../components/tables/InteractiveFloorPlan';
import { TableViewList } from '../components/tables/TableViewList';
import { AddTableModal } from '../components/tables/AddTableModal';
import { EditTableModal } from '../components/tables/EditTableModal';
import { DeleteTableModal } from '../components/tables/DeleteTableModal';
import { TableQrModal } from '../components/tables/TableQrModal';
import { ToastNotification, ToastMessage } from '../components/tables/ToastNotification';
import {
  RestaurantTable,
  TableStats,
  TableStatus,
  TableSection,
  CreateTablePayload,
  UpdateTablePayload,
} from '../types/table';
import {
  fetchTablesApi,
  fetchTableStatsApi,
  createTableApi,
  updateTableApi,
  deleteTableApi,
  updateTableStatusApi,
  fetchStaffOptionsApi,
} from '../api/tables';
import { useAuth } from '../context/AuthContext';

export const TableManagementPage: React.FC = () => {
  const { token, user } = useAuth();
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [stats, setStats] = useState<TableStats | null>(null);
  const [staffOptions, setStaffOptions] = useState<
    Array<{ id: string; firstName: string; lastName: string; employeeId: string }>
  >([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<TableStatus | 'ALL'>('ALL');
  const [selectedSection, setSelectedSection] = useState<TableSection | 'ALL'>('ALL');
  const [viewMode, setViewMode] = useState<'floor' | 'list'>('floor');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<RestaurantTable | null>(null);
  const [deletingTable, setDeletingTable] = useState<RestaurantTable | null>(null);
  const [qrTable, setQrTable] = useState<RestaurantTable | null>(null);

  // Notifications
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

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const [tablesData, statsData] = await Promise.all([
        fetchTablesApi(token, {
          search: searchQuery,
          status: selectedStatus,
          section: selectedSection,
        }),
        fetchTableStatsApi(token),
      ]);
      setTables(tablesData);
      setStats(statsData);
    } catch (err: unknown) {
      addToast('error', 'Failed to load tables', err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  }, [token, searchQuery, selectedStatus, selectedSection]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Load staff options for assignment dropdown
  useEffect(() => {
    if (!token) return;
    fetchStaffOptionsApi(token)
      .then((data) => {
        setStaffOptions(data);
      })
      .catch(() => {
        // Fallback staff
        setStaffOptions([
          { id: 'st-1', firstName: 'Liam', lastName: 'Vance', employeeId: 'EMP-003' },
          { id: 'st-2', firstName: 'Sarah', lastName: 'Jenkins', employeeId: 'EMP-002' },
          { id: 'st-3', firstName: 'Marco', lastName: 'Rossi', employeeId: 'EMP-001' },
        ]);
      });
  }, [token]);

  // Handle Add Table
  const handleCreateTable = async (payload: CreateTablePayload) => {
    if (!token) return;
    const created = await createTableApi(token, payload);
    addToast('success', `Table #${created.tableNumber} Created`, `Added to ${created.section} with ${created.capacity} seats.`);
    await loadData();
  };

  // Handle Edit Table
  const handleUpdateTable = async (id: string, payload: UpdateTablePayload) => {
    if (!token) return;
    const updated = await updateTableApi(token, id, payload);
    addToast('success', `Table #${updated.tableNumber} Updated`, `Status: ${updated.status} | Capacity: ${updated.capacity}`);
    await loadData();
  };

  // Handle Delete Table
  const handleDeleteTable = async (id: string) => {
    if (!token) return;
    const res = await deleteTableApi(token, id);
    addToast('info', 'Table Removed', res.message);
    await loadData();
  };

  // Handle Quick Status Change
  const handleQuickStatusChange = async (table: RestaurantTable, newStatus: TableStatus) => {
    if (!token) return;
    try {
      await updateTableStatusApi(token, table.id, newStatus);
      addToast('success', `Table #${table.tableNumber} Status Changed`, `Now set to ${newStatus}`);
      await loadData();
    } catch (err: unknown) {
      addToast('error', 'Status Update Failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const nextTableNumber = tables.length > 0 ? Math.max(...tables.map((t) => t.tableNumber)) + 1 : 1;

  return (
    <div className="space-y-6">
      {/* Page Title & Top Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#141620] via-[#161824] to-[#12131b] border border-[#222533] shadow-card-dark">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
              <SquareDashedBottomCode className="w-6 h-6 text-[#ff6200]" />
              Restaurant Floor & Table Management
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ff620018] text-[#ff8533] border border-[#ff620038]">
              v3.0 Live
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Real-time seating orchestration, interactive floor plan, waiter assignment & SQLite persistence
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#191c27] hover:bg-[#222636] text-neutral-300 hover:text-white border border-[#272b3c] text-xs font-semibold transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
            <span>Sync</span>
          </button>

          {canManage && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ff6200] hover:bg-[#ff771f] text-white text-xs font-semibold shadow-glow-orange-sm transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Table</span>
            </button>
          )}
        </div>
      </div>

      {/* Stats Ribbon */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-4 rounded-xl bg-[#12141c] border border-[#202330]">
            <span className="text-[10px] font-mono text-neutral-400 uppercase">Total Tables</span>
            <p className="text-xl font-extrabold text-white font-mono mt-1">{stats.totalTables}</p>
            <span className="text-[10px] text-neutral-500 font-mono">{stats.totalCapacity} total capacity</span>
          </div>

          <div className="p-4 rounded-xl bg-[#1c140e] border border-[#ff6200]/40 shadow-glow-orange-sm">
            <span className="text-[10px] font-mono text-[#ff8533] uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff6200] animate-pulse" />
              Occupied
            </span>
            <p className="text-xl font-extrabold text-[#ff771f] font-mono mt-1">{stats.occupied}</p>
            <span className="text-[10px] text-neutral-400 font-mono">{stats.seatedGuests} seated guests</span>
          </div>

          <div className="p-4 rounded-xl bg-[#0f1513] border border-emerald-500/30">
            <span className="text-[10px] font-mono text-emerald-400 uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Available
            </span>
            <p className="text-xl font-extrabold text-emerald-300 font-mono mt-1">{stats.available}</p>
            <span className="text-[10px] text-neutral-400 font-mono">Immediate seating</span>
          </div>

          <div className="p-4 rounded-xl bg-[#17140f] border border-amber-500/30">
            <span className="text-[10px] font-mono text-amber-300 uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Reserved
            </span>
            <p className="text-xl font-extrabold text-amber-200 font-mono mt-1">{stats.reserved}</p>
            <span className="text-[10px] text-neutral-400 font-mono">Upcoming reservations</span>
          </div>

          <div className="p-4 rounded-xl bg-[#0f141a] border border-sky-500/30">
            <span className="text-[10px] font-mono text-sky-300 uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              Cleaning
            </span>
            <p className="text-xl font-extrabold text-sky-200 font-mono mt-1">{stats.cleaning}</p>
            <span className="text-[10px] text-neutral-400 font-mono">Busser attention</span>
          </div>

          <div className="p-4 rounded-xl bg-[#12141c] border border-[#202330]">
            <span className="text-[10px] font-mono text-neutral-400 uppercase">Floor Occupancy</span>
            <p className="text-xl font-extrabold text-white font-mono mt-1">{stats.occupancyRate}%</p>
            <div className="w-full h-1.5 rounded-full bg-[#1e212d] mt-1.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#cc4e00] to-[#ff6200]"
                style={{ width: `${stats.occupancyRate}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Filter and View Bar */}
      <div className="p-4 rounded-2xl bg-[#12141c] border border-[#202330] flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search table #, waiter, section..."
            className="w-full bg-[#0a0c10] border border-[#222533] text-xs text-white placeholder-neutral-500 rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-[#ff6200]"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto p-1 rounded-xl bg-[#0a0c10] border border-[#1f222e]">
          {(['ALL', 'AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING'] as (TableStatus | 'ALL')[]).map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap capitalize ${
                selectedStatus === st
                  ? 'bg-[#ff6200] text-white shadow-glow-orange-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {st.toLowerCase()}
            </button>
          ))}
        </div>

        {/* Section Filter */}
        <div className="flex items-center gap-2">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value as TableSection | 'ALL')}
            className="bg-[#0a0c10] border border-[#222533] text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-[#ff6200]"
          >
            <option value="ALL">All Floor Sections</option>
            <option value="MAIN_DINING">Main Dining</option>
            <option value="PATIO">Open-Air Patio</option>
            <option value="VIP_LOUNGE">VIP Lounge</option>
            <option value="BAR">Bar Terrace</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center rounded-xl bg-[#0a0c10] p-1 border border-[#1f222e]">
            <button
              onClick={() => setViewMode('floor')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'floor' ? 'bg-[#1e212d] text-white' : 'text-neutral-400 hover:text-white'
              }`}
              title="Interactive Floor Plan View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'list' ? 'bg-[#1e212d] text-white' : 'text-neutral-400 hover:text-white'
              }`}
              title="Table Directory List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main View: Interactive Floor Plan vs List */}
      {viewMode === 'floor' ? (
        <InteractiveFloorPlan
          tables={tables}
          onEditTable={(table) => setEditingTable(table)}
          onDeleteTable={(table) => setDeletingTable(table)}
          onQuickStatusChange={handleQuickStatusChange}
          onViewQrCode={(table) => setQrTable(table)}
          canManage={canManage}
        />
      ) : (
        <TableViewList
          tables={tables}
          onEditTable={(table) => setEditingTable(table)}
          onDeleteTable={(table) => setDeletingTable(table)}
          onQuickStatusChange={handleQuickStatusChange}
          onViewQrCode={(table) => setQrTable(table)}
          canManage={canManage}
        />
      )}

      {/* Modals */}
      <AddTableModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateTable}
        suggestedTableNumber={nextTableNumber}
        staffOptions={staffOptions}
      />

      <EditTableModal
        isOpen={!!editingTable}
        table={editingTable}
        onClose={() => setEditingTable(null)}
        onSubmit={handleUpdateTable}
        staffOptions={staffOptions}
      />

      <DeleteTableModal
        isOpen={!!deletingTable}
        table={deletingTable}
        onClose={() => setDeletingTable(null)}
        onConfirmDelete={handleDeleteTable}
      />

      <TableQrModal
        isOpen={!!qrTable}
        table={qrTable}
        onClose={() => setQrTable(null)}
      />

      {/* Toast Notifications */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
