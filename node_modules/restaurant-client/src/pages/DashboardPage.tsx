import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Percent,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { StatCard } from '../components/dashboard/StatCard';
import { SalesRevenueChart } from '../components/dashboard/SalesRevenueChart';
import { RecentOrdersTable } from '../components/dashboard/RecentOrdersTable';
import { TableStatusGrid } from '../components/dashboard/TableStatusGrid';
import { PopularDishes } from '../components/dashboard/PopularDishes';
import { QuickOrderModal } from '../components/dashboard/QuickOrderModal';
import { DashboardData, Order } from '../types/restaurant';
import { fallbackDemoData } from '../data/demoData';
import { fetchDashboardData } from '../api/health';

interface DashboardPageProps {
  isQuickOrderOpen: boolean;
  onCloseQuickOrder: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  isQuickOrderOpen,
  onCloseQuickOrder,
}) => {
  const [data, setData] = useState<DashboardData>(fallbackDemoData);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const loadData = async () => {
    setIsLoading(true);
    try {
      const liveData = await fetchDashboardData();
      setData(liveData);
    } catch {
      // Graceful fallback to rich realistic demo dataset
      setData(fallbackDemoData);
    } finally {
      setIsLoading(false);
      setLastRefreshed(new Date());
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOrderCreated = (newOrder: Order) => {
    setData((prev) => ({
      ...prev,
      recentOrders: [newOrder, ...prev.recentOrders],
      summary: {
        ...prev.summary,
        todayRevenue: prev.summary.todayRevenue + newOrder.finalAmount,
        totalOrdersToday: prev.summary.totalOrdersToday + 1,
      },
    }));
  };

  const { summary } = data;

  return (
    <div className="space-y-6">
      {/* Overview Top Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#141620] via-[#161824] to-[#12131b] border border-[#222533] shadow-card-dark">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Executive Restaurant Overview
            </h2>
            <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#ff620018] text-[#ff8533] border border-[#ff620038]">
              <Sparkles className="w-3 h-3 text-[#ff6200]" />
              v1.0 Operational
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Real-time telemetry from POS terminals, dining floor, and kitchen line
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-mono text-neutral-400 hidden md:inline">
            Updated {lastRefreshed.toLocaleTimeString()}
          </span>
          <button
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#191c27] hover:bg-[#222636] text-neutral-300 hover:text-white border border-[#272b3c] text-xs font-semibold transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
            <span>Sync Stats</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Today's Revenue */}
        <StatCard
          title="Today's Revenue"
          value={`$${summary.todayRevenue.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          changePercentage={summary.todayGrowthPercentage}
          periodLabel="vs yesterday"
          icon={DollarSign}
          subValue={`$${summary.weeklyRevenue.toLocaleString()}`}
          subLabel="7-Day Gross"
          badgeText="Daily Net"
        />

        {/* Card 2: Total Orders */}
        <StatCard
          title="Total Orders"
          value={`${summary.totalOrdersToday}`}
          changePercentage={summary.ordersGrowthPercentage}
          periodLabel="velocity"
          icon={ShoppingBag}
          subValue="4.2m"
          subLabel="Avg Prep Time"
          badgeText="Active Shift"
        />

        {/* Card 3: Active Tables */}
        <StatCard
          title="Active Tables"
          value={`${summary.activeTablesCount} / ${summary.totalTablesCount}`}
          changePercentage={summary.occupancyRate}
          periodLabel="capacity"
          icon={Users}
          subValue="6 Free"
          subLabel="Table Turnover"
          badgeText="Main Floor"
        />

        {/* Card 4: Average Order Value (AOV) */}
        <StatCard
          title="Average Order Value"
          value={`$${summary.averageOrderValue.toFixed(2)}`}
          changePercentage={summary.aovGrowthPercentage}
          periodLabel="basket size"
          icon={Percent}
          subValue="94%"
          subLabel="Guest Satisfaction"
          badgeText="Target $45+"
        />
      </div>

      {/* Section 2: Sales Chart & Signature Dishes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesRevenueChart data={data.salesChart} />
        </div>
        <div className="lg:col-span-1">
          <PopularDishes dishes={data.popularDishes} />
        </div>
      </div>

      {/* Section 3: Dining Floor Table Status */}
      <TableStatusGrid tables={data.tables} totalCapacity={data.tables.length} />

      {/* Section 4: Recent Orders Dispatch Table */}
      <RecentOrdersTable orders={data.recentOrders} />

      {/* Quick Order Modal */}
      <QuickOrderModal
        isOpen={isQuickOrderOpen}
        onClose={onCloseQuickOrder}
        onOrderCreated={handleOrderCreated}
      />
    </div>
  );
};
