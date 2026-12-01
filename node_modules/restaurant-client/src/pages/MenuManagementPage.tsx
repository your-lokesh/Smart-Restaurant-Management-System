import React, { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  Plus,
  Search,
  RefreshCw,
  LayoutGrid,
  List,
  FolderPlus,
  CheckCircle2,
  AlertOctagon,
  Filter,
  X,
} from 'lucide-react';
import {
  MenuItem,
  Category,
  MenuStats,
  CreateMenuItemPayload,
  UpdateMenuItemPayload,
} from '../types/menu';
import {
  fetchMenuItemsApi,
  fetchCategoriesApi,
  fetchMenuStatsApi,
  createMenuItemApi,
  updateMenuItemApi,
  deleteMenuItemApi,
  toggleMenuItemAvailabilityApi,
  createCategoryApi,
} from '../api/menu';
import { FoodCard } from '../components/menu/FoodCard';
import { FoodTableList } from '../components/menu/FoodTableList';
import { AddFoodModal } from '../components/menu/AddFoodModal';
import { EditFoodModal } from '../components/menu/EditFoodModal';
import { DeleteFoodModal } from '../components/menu/DeleteFoodModal';
import { VegNonVegBadge } from '../components/menu/VegNonVegBadge';
import { ToastNotification, ToastMessage } from '../components/tables/ToastNotification';
import { useAuth } from '../context/AuthContext';

export const MenuManagementPage: React.FC = () => {
  const { token, user } = useAuth();

  // State
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<MenuStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');
  const [vegFilter, setVegFilter] = useState<'ALL' | 'VEG' | 'NON_VEG'>('ALL');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'AVAILABLE' | 'OUT_OF_STOCK'>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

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

  // RBAC permissions
  // ADMIN and MANAGER can create, edit, delete, toggle.
  // KITCHEN can edit dishes and toggle 86-stock status.
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'KITCHEN';
  const canDelete = user?.role === 'ADMIN' || user?.role === 'MANAGER';
  const canAdd = user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'KITCHEN';

  // Fetch all menu data
  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const isVegParam = vegFilter === 'ALL' ? undefined : vegFilter === 'VEG';
      const isAvailableParam =
        stockFilter === 'ALL' ? undefined : stockFilter === 'AVAILABLE';

      const [itemsData, categoriesData, statsData] = await Promise.all([
        fetchMenuItemsApi(token, {
          categoryId: selectedCategoryId,
          search: searchQuery,
          isVeg: isVegParam,
          isAvailable: isAvailableParam,
        }),
        fetchCategoriesApi(token),
        fetchMenuStatsApi(token),
      ]);

      setItems(itemsData);
      setCategories(categoriesData);
      setStats(statsData);
    } catch (err: unknown) {
      addToast('error', 'Failed to load menu items', err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  }, [token, selectedCategoryId, searchQuery, vegFilter, stockFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handlers
  const handleCreateItem = async (payload: CreateMenuItemPayload) => {
    if (!token) return;
    const newItem = await createMenuItemApi(token, payload);
    addToast('success', `Created "${newItem.name}"`, `Priced at ₹${newItem.price} in ${newItem.category?.name || 'Menu'}.`);
    setIsAddModalOpen(false);
    await loadData();
  };

  const handleUpdateItem = async (id: string, payload: UpdateMenuItemPayload) => {
    if (!token) return;
    const updated = await updateMenuItemApi(token, id, payload);
    addToast('success', `Updated "${updated.name}"`, 'Menu item details saved successfully.');
    setEditingItem(null);
    await loadData();
  };

  const handleDeleteItem = async (id: string) => {
    if (!token) return;
    await deleteMenuItemApi(token, id);
    addToast('info', 'Dish Removed', 'The item has been successfully removed from the active catalog.');
    setDeletingItem(null);
    await loadData();
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    if (!token) return;
    try {
      const res = await toggleMenuItemAvailabilityApi(token, item.id);
      addToast(
        res.isAvailable ? 'success' : 'info',
        res.isAvailable ? `Marked "${item.name}" In Stock` : `86'd "${item.name}" (Out of Stock)`,
        res.isAvailable ? 'Available for POS orders and customer ordering.' : 'Unavailable for guest orders.'
      );
      // Optimistic update
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isAvailable: res.isAvailable } : i))
      );
      // Reload stats in background
      fetchMenuStatsApi(token).then(setStats).catch(() => {});
    } catch (err: unknown) {
      addToast('error', 'Availability toggle failed', err instanceof Error ? err.message : 'Error');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newCategoryName.trim()) return;

    setIsCreatingCategory(true);
    try {
      const cat = await createCategoryApi(token, newCategoryName.trim(), newCategoryDesc.trim() || undefined);
      addToast('success', `Category "${cat.name}" Created`, 'New culinary category is ready for dishes.');
      setNewCategoryName('');
      setNewCategoryDesc('');
      setIsCategoryModalOpen(false);
      await loadData();
    } catch (err: unknown) {
      addToast('error', 'Category creation failed', err instanceof Error ? err.message : 'Error');
    } finally {
      setIsCreatingCategory(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0f1117] border border-[#1b1e28] shadow-card-dark">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#ff6200] to-[#d94800] flex items-center justify-center text-white shadow-glow-orange shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                Food Menu & Catalog
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-orange-500/10 text-[#ff6200] border border-[#ff6200]/25">
                Version 4.0
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Manage gourmet dishes, chef pricing in INR (₹), FSSAI dietary tags & real-time 86-stockout controls.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 bg-[#161822] hover:bg-[#1e212f] border border-[#232737] transition"
            title="Refresh Menu Items"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {canAdd && (
            <>
              <button
                onClick={() => setIsCategoryModalOpen(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-neutral-300 bg-[#161822] hover:bg-[#1e212f] border border-[#232737] hover:border-[#ff6200]/40 transition"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#ff6200]" />
                <span>+ Category</span>
              </button>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#ff6200] hover:bg-[#e05600] transition shadow-glow-orange"
              >
                <Plus className="w-4 h-4" />
                <span>Add Dish</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* 2. Menu Quick Telemetry / Stats Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Dishes */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-[#1d202b] shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">Total Dishes</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-white">
              {stats ? stats.totalItems : '—'}
            </span>
            <span className="text-[10px] font-mono text-neutral-400">
              {categories.length} Categories
            </span>
          </div>
        </div>

        {/* Pure Veg */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-emerald-950/30 shadow-card-dark">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase font-mono tracking-wider text-emerald-400/90">Vegetarian</p>
            <VegNonVegBadge isVeg={true} size="sm" />
          </div>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {stats ? stats.vegCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-emerald-500/70">
              {stats && stats.totalItems > 0
                ? `${Math.round((stats.vegCount / stats.totalItems) * 100)}%`
                : '0%'}
            </span>
          </div>
        </div>

        {/* Non Veg */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-rose-950/30 shadow-card-dark">
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase font-mono tracking-wider text-rose-400/90">Non-Veg</p>
            <VegNonVegBadge isVeg={false} size="sm" />
          </div>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-rose-400">
              {stats ? stats.nonVegCount : '—'}
            </span>
            <span className="text-[10px] font-mono text-rose-500/70">
              {stats && stats.totalItems > 0
                ? `${Math.round((stats.nonVegCount / stats.totalItems) * 100)}%`
                : '0%'}
            </span>
          </div>
        </div>

        {/* In Stock Active */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-[#1d202b] shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">In Stock</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-emerald-400">
              {stats ? stats.availableCount : '—'}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-emerald-400">
              <CheckCircle2 className="w-3 h-3" /> Live
            </span>
          </div>
        </div>

        {/* 86-ed / Sold Out */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-[#1d202b] shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">86'd / Sold Out</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-amber-400">
              {stats ? stats.outOfStockCount : '—'}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-amber-400">
              <AlertOctagon className="w-3 h-3" /> Paused
            </span>
          </div>
        </div>

        {/* Average Price */}
        <div className="p-4 rounded-xl bg-[#11131a] border border-[#1d202b] shadow-card-dark">
          <p className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">Avg Dish Price</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-bold font-mono text-[#ff6200]">
              ₹{stats ? stats.averagePriceINR : '0'}
            </span>
            <span className="text-[10px] font-mono text-neutral-400">INR</span>
          </div>
        </div>
      </div>

      {/* 3. Filter Controls & View Switcher */}
      <div className="p-4 rounded-2xl bg-[#0f1117] border border-[#1b1e28] space-y-3.5 shadow-card-dark">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dishes by name, ingredients, or allergens..."
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-[#161822] border border-[#232737] text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Dietary & Stock Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Veg / Non-Veg Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-[#161822] border border-[#232737] text-xs">
              <button
                onClick={() => setVegFilter('ALL')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  vegFilter === 'ALL' ? 'bg-[#252a3a] text-white font-bold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                All Diets
              </button>
              <button
                onClick={() => setVegFilter('VEG')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition ${
                  vegFilter === 'VEG' ? 'bg-emerald-950/60 text-emerald-300 font-bold border border-emerald-500/30' : 'text-neutral-400 hover:text-emerald-300'
                }`}
              >
                <VegNonVegBadge isVeg={true} size="sm" />
                <span>Veg</span>
              </button>
              <button
                onClick={() => setVegFilter('NON_VEG')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-medium transition ${
                  vegFilter === 'NON_VEG' ? 'bg-rose-950/60 text-rose-300 font-bold border border-rose-500/30' : 'text-neutral-400 hover:text-rose-300'
                }`}
              >
                <VegNonVegBadge isVeg={false} size="sm" />
                <span>Non-Veg</span>
              </button>
            </div>

            {/* Stock Switcher */}
            <div className="flex items-center p-1 rounded-xl bg-[#161822] border border-[#232737] text-xs">
              <button
                onClick={() => setStockFilter('ALL')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  stockFilter === 'ALL' ? 'bg-[#252a3a] text-white font-bold' : 'text-neutral-400 hover:text-white'
                }`}
              >
                All Status
              </button>
              <button
                onClick={() => setStockFilter('AVAILABLE')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  stockFilter === 'AVAILABLE' ? 'bg-emerald-950/60 text-emerald-300 font-bold border border-emerald-500/30' : 'text-neutral-400 hover:text-white'
                }`}
              >
                In Stock
              </button>
              <button
                onClick={() => setStockFilter('OUT_OF_STOCK')}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  stockFilter === 'OUT_OF_STOCK' ? 'bg-amber-950/60 text-amber-300 font-bold border border-amber-500/30' : 'text-neutral-400 hover:text-white'
                }`}
              >
                86'd
              </button>
            </div>

            {/* View Switcher: Grid vs Table */}
            <div className="flex items-center p-1 rounded-xl bg-[#161822] border border-[#232737]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'grid' ? 'bg-[#ff6200] text-white shadow-glow-orange' : 'text-neutral-400 hover:text-white'
                }`}
                title="Photo Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition ${
                  viewMode === 'table' ? 'bg-[#ff6200] text-white shadow-glow-orange' : 'text-neutral-400 hover:text-white'
                }`}
                title="Tabular Data View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Horizontal Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          <button
            onClick={() => setSelectedCategoryId('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 ${
              selectedCategoryId === 'ALL'
                ? 'bg-[#ff6200] text-white shadow-glow-orange'
                : 'bg-[#161822] text-neutral-400 hover:text-white border border-[#222636]'
            }`}
          >
            <span>All Categories</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
              selectedCategoryId === 'ALL' ? 'bg-black/20 text-white' : 'bg-[#202331] text-neutral-400'
            }`}>
              {stats?.totalItems || items.length}
            </span>
          </button>

          {categories.map((category) => {
            const isSelected = selectedCategoryId === category.id;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategoryId(category.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#ff6200] text-white shadow-glow-orange'
                    : 'bg-[#161822] text-neutral-400 hover:text-white border border-[#222636]'
                }`}
              >
                <span>{category.name}</span>
                {category._count?.items !== undefined && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isSelected ? 'bg-black/20 text-white' : 'bg-[#202331] text-neutral-400'
                  }`}>
                    {category._count.items}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Main Menu Display Area */}
      {isLoading ? (
        <div className="min-h-[340px] rounded-2xl bg-[#0f1117] border border-[#1b1e28] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200] animate-pulse mb-3">
            <BookOpen className="w-6 h-6 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-white">Loading Gourmet Catalog...</p>
          <p className="text-xs text-neutral-400 mt-1">Retrieving dish recipes, ₹ prices, and kitchen statuses.</p>
        </div>
      ) : items.length === 0 ? (
        <div className="min-h-[340px] rounded-2xl bg-[#0f1117] border border-[#1b1e28] flex flex-col items-center justify-center p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#161822] border border-[#232737] flex items-center justify-center text-neutral-400 mb-3">
            <Filter className="w-6 h-6 text-neutral-400" />
          </div>
          <h3 className="text-base font-bold text-white">No Menu Items Found</h3>
          <p className="text-xs text-neutral-400 max-w-sm mt-1">
            No culinary dishes matched your active filters or search terms. Try clearing search keywords or adding a new dish.
          </p>
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategoryId('ALL');
                setVegFilter('ALL');
                setStockFilter('ALL');
              }}
              className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-300 bg-[#161822] hover:bg-[#1e212f] border border-[#232737] transition"
            >
              Clear All Filters
            </button>
            {canAdd && (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#ff6200] hover:bg-[#e05600] transition shadow-glow-orange"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add First Dish</span>
              </button>
            )}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => (
            <FoodCard
              key={item.id}
              item={item}
              onEdit={(food) => setEditingItem(food)}
              onDelete={(food) => setDeletingItem(food)}
              onToggleAvailability={handleToggleAvailability}
              canEdit={canEdit}
              canDelete={canDelete}
            />
          ))}
        </div>
      ) : (
        <FoodTableList
          items={items}
          onEdit={(food) => setEditingItem(food)}
          onDelete={(food) => setDeletingItem(food)}
          onToggleAvailability={handleToggleAvailability}
          canEdit={canEdit}
          canDelete={canDelete}
        />
      )}

      {/* 5. Modals */}
      <AddFoodModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateItem}
        categories={categories}
        token={token}
      />

      <EditFoodModal
        isOpen={!!editingItem}
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSubmit={handleUpdateItem}
        categories={categories}
        token={token}
      />

      <DeleteFoodModal
        isOpen={!!deletingItem}
        item={deletingItem}
        onClose={() => setDeletingItem(null)}
        onConfirmDelete={handleDeleteItem}
      />

      {/* Create Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#14161f] border border-[#272a39] w-full max-w-md rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-[#222533]">
              <div className="flex items-center gap-2.5 text-[#ff6200]">
                <FolderPlus className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">New Menu Category</h3>
              </div>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#202330]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                  Category Name <span className="text-[#ff6200]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Artisanal Cocktails, Gourmet Dim Sum"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0c0d12] border border-[#272a39] text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                  Description <span className="text-neutral-500">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Short culinary description for this category..."
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-[#0c0d12] border border-[#272a39] text-white focus:outline-none focus:border-[#ff6200]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#222533]">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-300 hover:bg-[#202330] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingCategory || !newCategoryName.trim()}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-[#ff6200] hover:bg-[#e05600] transition disabled:opacity-50 shadow-glow-orange"
                >
                  {isCreatingCategory ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create Category</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Notification Container */}
      <ToastNotification toasts={toasts} onDismiss={removeToast} />
    </div>
  );
};
