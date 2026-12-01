import React, { useState, useEffect, useCallback } from 'react';
import {
  Boxes,
  Search,
  Filter,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
} from 'lucide-react';
import { MenuItem, Category } from '../types/menu';
import { fetchMenuItemsApi, fetchCategoriesApi, toggleMenuItemAvailabilityApi } from '../api/menu';
import { useAuth } from '../context/AuthContext';

export const InventoryPage: React.FC = () => {
  const { token, user } = useAuth();
  const canToggle = user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'KITCHEN';

  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [stockFilter, setStockFilter] = useState<'ALL' | 'IN_STOCK' | 'OUT_OF_STOCK'>('ALL');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const [itemsData, catsData] = await Promise.all([
        fetchMenuItemsApi(token),
        fetchCategoriesApi(token),
      ]);
      setItems(itemsData);
      setCategories(catsData);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load stock data.');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleStock = async (itemId: string) => {
    if (!token || !canToggle) return;
    setTogglingId(itemId);
    try {
      const res = await toggleMenuItemAvailabilityApi(token, itemId);
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, isAvailable: res.isAvailable } : item))
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update stock status.');
    } finally {
      setTogglingId(null);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'ALL' || item.categoryId === selectedCategory;
    const matchesStock =
      stockFilter === 'ALL' ||
      (stockFilter === 'IN_STOCK' && item.isAvailable) ||
      (stockFilter === 'OUT_OF_STOCK' && !item.isAvailable);
    return matchesSearch && matchesCat && matchesStock;
  });

  const totalCount = items.length;
  const inStockCount = items.filter((i) => i.isAvailable).length;
  const outOfStockCount = items.filter((i) => !i.isAvailable).length;
  const stockHealthRate = totalCount > 0 ? Math.round((inStockCount / totalCount) * 100) : 100;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-widest text-[#ff6200] uppercase font-bold px-2 py-0.5 rounded bg-[#ff6200]/10 border border-[#ff6200]/30">
              Kitchen Inventory
            </span>
            <span className="text-xs font-mono text-neutral-400">• Version 10.0</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2.5">
            <Boxes className="w-6 h-6 text-[#ff6200]" /> Stock & Recipe Depletion Tracking
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Live pantry availability, 86-stockout controls, prep station alerts, and recipe health
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-[#141620] border border-[#262939] text-xs font-semibold text-neutral-200 hover:text-white hover:border-[#ff6200]/50 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
          <span>Refresh Stock</span>
        </button>
      </div>

      {/* Summary KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">Tracked Dishes</span>
          <p className="text-2xl font-bold font-mono text-white mt-1">{totalCount}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">In Stock (Active)</span>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{inStockCount}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">86'd (Out of Stock)</span>
          <p className="text-2xl font-bold font-mono text-rose-400 mt-1">{outOfStockCount}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">Pantry Readiness</span>
          <p className="text-2xl font-bold font-mono text-[#ff8533] mt-1">{stockHealthRate}%</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029] space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dish or category..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#141620] border border-[#242738] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setStockFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition ${
                stockFilter === 'ALL'
                  ? 'bg-[#ff6200] text-black font-bold'
                  : 'bg-[#141620] border border-[#242738] text-neutral-300 hover:text-white'
              }`}
            >
              ALL STATUS
            </button>
            <button
              onClick={() => setStockFilter('IN_STOCK')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition ${
                stockFilter === 'IN_STOCK'
                  ? 'bg-emerald-500 text-black font-bold'
                  : 'bg-[#141620] border border-[#242738] text-emerald-400 hover:text-white'
              }`}
            >
              IN STOCK ({inStockCount})
            </button>
            <button
              onClick={() => setStockFilter('OUT_OF_STOCK')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition ${
                stockFilter === 'OUT_OF_STOCK'
                  ? 'bg-rose-500 text-white font-bold'
                  : 'bg-[#141620] border border-[#242738] text-rose-400 hover:text-white'
              }`}
            >
              86'D ({outOfStockCount})
            </button>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 border-t border-[#1a1d28]">
          <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-mono whitespace-nowrap transition ${
              selectedCategory === 'ALL'
                ? 'bg-neutral-200 text-black font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono whitespace-nowrap transition ${
                selectedCategory === c.id
                  ? 'bg-neutral-200 text-black font-bold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-xs text-rose-400">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stock Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-neutral-500">Loading inventory catalog...</div>
      ) : filteredItems.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#0c0d12] border border-[#1e2029] text-center text-neutral-500 text-xs">
          No inventory items match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`p-5 rounded-2xl bg-[#0c0d12] border transition space-y-4 shadow-card-dark ${
                item.isAvailable ? 'border-[#1e2029] hover:border-emerald-500/30' : 'border-rose-500/30 bg-rose-950/10'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#171924] border border-[#26293a] text-neutral-300">
                    {item.category.name}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1.5">{item.name}</h3>
                  <p className="text-xs font-mono text-[#ff8533] font-bold">₹{item.price.toFixed(2)}</p>
                </div>

                <div
                  className={`flex items-center gap-1 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                    item.isAvailable
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                  }`}
                >
                  {item.isAvailable ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> In Stock
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3" /> 86'd
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-neutral-400 border-t border-[#1a1d28] pt-3">
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-neutral-500" /> Prep: {item.prepTimeMinutes} mins
                </span>
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Layers className="w-3.5 h-3.5 text-neutral-500" /> {item.isVeg ? 'Vegetarian' : 'Non-Veg'}
                </span>
              </div>

              {canToggle && (
                <div className="border-t border-[#1a1d28] pt-3">
                  <button
                    onClick={() => handleToggleStock(item.id)}
                    disabled={togglingId === item.id}
                    className={`w-full py-2 rounded-xl text-xs font-mono font-bold transition flex items-center justify-center gap-2 ${
                      item.isAvailable
                        ? 'bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25'
                        : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
                    }`}
                  >
                    {togglingId === item.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : item.isAvailable ? (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> 86 Item (Mark Sold Out)
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Restock Item (Mark Available)
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
