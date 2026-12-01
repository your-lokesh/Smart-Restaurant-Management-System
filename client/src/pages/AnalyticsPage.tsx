import React, { useState, useEffect, useCallback } from 'react';
import {
  TrendingUp,
  Receipt,
  Calendar,
  Download,
  RefreshCw,
  Star,
  Award,
  AlertTriangle,
  UtensilsCrossed,
  CreditCard,
  Banknote,
  QrCode,
  PieChart as PieIcon,
  Table as TableIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  AnalyticsFilterParams,
  AnalyticsOverviewResponse,
  DateRangePreset,
} from '../types/analytics';
import {
  fetchAnalyticsOverviewApi,
  downloadReportCsvApi,
} from '../api/analytics';
import { useAuth } from '../context/AuthContext';

const CATEGORY_COLORS = ['#ff6200', '#10b981', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#6366f1'];

export const AnalyticsPage: React.FC = () => {
  const { token } = useAuth();

  const [dateRange, setDateRange] = useState<DateRangePreset>('7d');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [isCustomDate, setIsCustomDate] = useState<boolean>(false);

  const [data, setData] = useState<AnalyticsOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const filter: AnalyticsFilterParams = {
        range: isCustomDate ? 'custom' : dateRange,
        startDate: isCustomDate && startDate ? startDate : undefined,
        endDate: isCustomDate && endDate ? endDate : undefined,
      };

      const res = await fetchAnalyticsOverviewApi(filter, token);
      setData(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load analytics records.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, [dateRange, isCustomDate, startDate, endDate, token]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExportCsv = async (type: 'sales' | 'dishes' | 'feedback') => {
    setIsExporting(type);
    try {
      const filter: AnalyticsFilterParams = {
        range: isCustomDate ? 'custom' : dateRange,
        startDate: isCustomDate && startDate ? startDate : undefined,
        endDate: isCustomDate && endDate ? endDate : undefined,
      };
      await downloadReportCsvApi(type, filter, token);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setIsExporting(null);
    }
  };

  return (
    <div className="space-y-6 pb-16 text-neutral-200">
      {/* 1. Header & Date Range Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff6200] animate-pulse" />
            <h2 className="text-xl font-black text-white tracking-tight">Executive Restaurant Analytics</h2>
          </div>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time financial telemetry, menu engineering, table turnover & guest reviews
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Preset Buttons */}
          <div className="flex items-center bg-[#141620] p-1 rounded-xl border border-[#222535] text-xs">
            {[
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: 'month', label: 'This Month' },
              { id: 'all', label: 'All Time' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setDateRange(p.id as DateRangePreset);
                  setIsCustomDate(false);
                }}
                className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                  dateRange === p.id && !isCustomDate
                    ? 'bg-[#ff6200] text-white shadow-glow-orange font-semibold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              onClick={() => setIsCustomDate(!isCustomDate)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1 ${
                isCustomDate
                  ? 'bg-[#ff6200] text-white shadow-glow-orange font-semibold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Custom</span>
            </button>
          </div>

          {/* Custom Date Pickers */}
          {isCustomDate && (
            <div className="flex items-center gap-2 bg-[#141620] px-3 py-1.5 rounded-xl border border-[#222535] text-xs">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-[#0b0c10] border border-neutral-700 rounded-lg px-2 py-1 text-white text-[11px] font-mono focus:outline-none focus:border-[#ff6200]"
              />
              <span className="text-neutral-500">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-[#0b0c10] border border-neutral-700 rounded-lg px-2 py-1 text-white text-[11px] font-mono focus:outline-none focus:border-[#ff6200]"
              />
            </div>
          )}

          {/* Refresh Button */}
          <button
            onClick={loadAnalytics}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-[#141620] border border-[#222535] text-neutral-300 hover:text-white hover:bg-neutral-800 transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
          </button>

          {/* Export Reports Dropdown / Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleExportCsv('sales')}
              disabled={isExporting !== null}
              className="px-3 py-2 rounded-xl bg-[#141620] border border-[#222535] text-neutral-300 hover:text-white hover:border-[#ff6200]/40 text-xs font-medium flex items-center gap-1.5 transition"
              title="Download Revenue & Sales CSV"
            >
              <Download className="w-3.5 h-3.5 text-[#ff6200]" />
              <span className="hidden sm:inline">Sales CSV</span>
            </button>
            <button
              onClick={() => handleExportCsv('dishes')}
              disabled={isExporting !== null}
              className="px-3 py-2 rounded-xl bg-[#141620] border border-[#222535] text-neutral-300 hover:text-white hover:border-[#ff6200]/40 text-xs font-medium flex items-center gap-1.5 transition"
              title="Download Menu Item Performance CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Dishes CSV</span>
            </button>
            <button
              onClick={() => handleExportCsv('feedback')}
              disabled={isExporting !== null}
              className="px-3 py-2 rounded-xl bg-[#141620] border border-[#222535] text-neutral-300 hover:text-white hover:border-[#ff6200]/40 text-xs font-medium flex items-center gap-1.5 transition"
              title="Download Guest Feedback Reviews CSV"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Reviews CSV</span>
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-400 text-xs">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 2. Primary KPI Telemetry Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Daily Revenue */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between shadow-card-dark">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Daily Revenue (Today)</span>
            <h3 className="text-2xl font-bold font-mono text-white mt-1">
              ₹{(data?.metrics.dailyRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
              <TrendingUp className="w-3 h-3" /> Live SQLite Settlements
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-[#ff6200]/15 border border-[#ff6200]/30 flex items-center justify-center text-[#ff6200]">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Weekly Revenue */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between shadow-card-dark">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Weekly Revenue (7 Days)</span>
            <h3 className="text-2xl font-bold font-mono text-white mt-1">
              ₹{(data?.metrics.weeklyRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-neutral-400 mt-1 block">7-day rolling window</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Monthly Revenue */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between shadow-card-dark">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Monthly Revenue (30 Days)</span>
            <h3 className="text-2xl font-bold font-mono text-white mt-1">
              ₹{(data?.metrics.monthlyRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
            <span className="text-[10px] text-neutral-400 mt-1 block">30-day rolling volume</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>

        {/* Card 4: Total Orders & Average Order Value */}
        <div className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] flex items-center justify-between shadow-card-dark">
          <div>
            <span className="text-[11px] font-mono uppercase text-neutral-400">Total Orders / AOV</span>
            <div className="flex items-baseline gap-2 mt-1">
              <h3 className="text-2xl font-bold font-mono text-[#ff6200]">{data?.metrics.totalOrders || 0}</h3>
              <span className="text-xs text-neutral-400">orders</span>
            </div>
            <span className="text-[11px] font-mono text-neutral-300 mt-0.5 block">
              Avg Order Value: <strong className="text-white">₹{(data?.metrics.averageOrderValue || 0).toFixed(2)}</strong>
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. Recharts Section: Revenue Velocity & Trend Time-Series */}
      <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#ff6200]" />
              Revenue & Order Volume Velocity
            </h3>
            <p className="text-xs text-neutral-400">
              Daily revenue trajectory and dining check distributions
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-[#171922] border border-[#272a39] text-[#ff771f]">
            Period Revenue: ₹{(data?.metrics.periodRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="h-72 w-full pt-2">
          {data?.revenueTrend && data.revenueTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.revenueTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff6200" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#ff6200" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2230" vertical={false} />
                <XAxis dataKey="label" stroke="#737373" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#737373" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#11131a', borderColor: '#2b2e40', borderRadius: '12px', fontSize: '12px' }}
                  formatter={(val: number) => [`₹${val.toFixed(2)}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#ff6200" strokeWidth={2.5} fillOpacity={1} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-neutral-500 text-xs">
              No revenue trend records available for this period.
            </div>
          )}
        </div>
      </div>

      {/* 4. Dual Section: Category Breakdown & Payment Methods */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category-Wise Revenue Share */}
        <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-[#ff6200]" />
              Category-Wise Revenue Share
            </h3>
            <span className="text-[10px] font-mono text-neutral-400">Ranked by volume</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="h-52 w-full flex items-center justify-center">
              {data?.categoryRevenue && data.categoryRevenue.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.categoryRevenue}
                      dataKey="revenue"
                      nameKey="categoryName"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={3}
                    >
                      {data.categoryRevenue.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#11131a', borderColor: '#2b2e40', borderRadius: '12px', fontSize: '11px' }}
                      formatter={(val: number) => [`₹${val.toFixed(2)}`, 'Revenue']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-neutral-500 text-xs">No category data</div>
              )}
            </div>

            {/* Category breakdown list */}
            <div className="space-y-2 text-xs">
              {(data?.categoryRevenue || []).map((cat, idx) => (
                <div key={cat.categoryId} className="flex items-center justify-between p-1.5 rounded-lg bg-[#11131b]">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length] }}
                    />
                    <span className="text-neutral-300 font-medium">{cat.categoryName}</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-white font-bold">₹{cat.revenue.toFixed(2)}</span>
                    <span className="text-neutral-500 text-[10px] ml-1">({cat.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Payment Tender Statistics */}
        <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              Settlement Tender Distribution
            </h3>
            <span className="text-[10px] font-mono text-neutral-400">Cash vs Simulated UPI</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Cash Tender Box */}
            <div className="p-4 rounded-xl bg-[#11141c] border border-emerald-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Banknote className="w-4 h-4" /> Physical Cash
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  {data?.paymentStatistics.cash.percentage || 0}%
                </span>
              </div>
              <p className="text-xl font-bold font-mono text-white mt-1">
                ₹{(data?.paymentStatistics.cash.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[10px] text-neutral-400 font-mono">
                {data?.paymentStatistics.cash.transactionCount || 0} cash bills settled
              </p>
            </div>

            {/* Simulated UPI Tender Box */}
            <div className="p-4 rounded-xl bg-[#11141c] border border-sky-500/20 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-sky-400 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4" /> Simulated UPI
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30">
                  {data?.paymentStatistics.simulatedUpi.percentage || 0}%
                </span>
              </div>
              <p className="text-xl font-bold font-mono text-white mt-1">
                ₹{(data?.paymentStatistics.simulatedUpi.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[10px] text-amber-400 font-mono">
                * {data?.paymentStatistics.simulatedUpi.transactionCount || 0} sandbox simulated
              </p>
            </div>
          </div>

          {/* Table Occupancy Strip */}
          <div className="pt-2 border-t border-[#1e2029]">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <TableIcon className="w-3.5 h-3.5 text-[#ff6200]" /> Floor Seating Occupancy
              </span>
              <span className="font-mono text-[#ff771f] font-bold">
                {data?.tableOccupancy.occupancyRate || 0}% Occupied ({data?.tableOccupancy.occupiedTables || 0}/{data?.tableOccupancy.totalTables || 0} Tables)
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono">
              <div className="p-2 rounded-lg bg-[#141620] border border-[#232635]">
                <span className="text-neutral-400 block">Available</span>
                <span className="text-emerald-400 font-bold text-xs">{data?.tableOccupancy.availableTables || 0}</span>
              </div>
              <div className="p-2 rounded-lg bg-[#141620] border border-[#232635]">
                <span className="text-neutral-400 block">Occupied</span>
                <span className="text-[#ff6200] font-bold text-xs">{data?.tableOccupancy.occupiedTables || 0}</span>
              </div>
              <div className="p-2 rounded-lg bg-[#141620] border border-[#232635]">
                <span className="text-neutral-400 block">Reserved</span>
                <span className="text-sky-400 font-bold text-xs">{data?.tableOccupancy.reservedTables || 0}</span>
              </div>
              <div className="p-2 rounded-lg bg-[#141620] border border-[#232635]">
                <span className="text-neutral-400 block">Cleaning</span>
                <span className="text-amber-400 font-bold text-xs">{data?.tableOccupancy.cleaningTables || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Food Menu Engineering: Best-Selling vs Least-Selling Foods */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 Best-Selling Foods */}
        <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Best-Selling Foods (Highest Volume)
            </h3>
            <span className="text-[10px] font-mono text-emerald-400">Top Performers</span>
          </div>

          <div className="space-y-2">
            {(data?.bestSellingFoods || []).map((dish, idx) => (
              <div
                key={dish.id}
                className="p-3 rounded-xl bg-[#12141c] border border-[#1f212d] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 font-mono font-bold flex items-center justify-center text-[11px]">
                    #{idx + 1}
                  </span>
                  <div>
                    <span className="font-semibold text-white block">{dish.name}</span>
                    <span className="text-[10px] text-neutral-400">{dish.categoryName} • ₹{dish.price.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <span className="text-emerald-400 font-bold block">{dish.quantitySold} sold</span>
                  <span className="text-[10px] text-neutral-400">₹{dish.revenue.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5 Least-Selling Foods */}
        <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4 text-rose-400" />
              Least-Selling Foods (Menu Optimization)
            </h3>
            <span className="text-[10px] font-mono text-rose-400">Lowest Velocity</span>
          </div>

          <div className="space-y-2">
            {(data?.leastSellingFoods || []).map((dish, idx) => (
              <div
                key={dish.id}
                className="p-3 rounded-xl bg-[#12141c] border border-[#1f212d] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-rose-500/10 text-rose-400 font-mono font-bold flex items-center justify-center text-[11px]">
                    #{idx + 1}
                  </span>
                  <div>
                    <span className="font-semibold text-white block">{dish.name}</span>
                    <span className="text-[10px] text-neutral-400">{dish.categoryName} • ₹{dish.price.toFixed(2)}</span>
                  </div>
                </div>
                <div className="text-right font-mono">
                  <span className="text-neutral-300 font-medium block">{dish.quantitySold} sold</span>
                  <span className="text-[10px] text-neutral-500">₹{dish.revenue.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Customer Dining Feedback & Reviews Hub */}
      <div className="p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029] space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#1e2029]">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              Customer Ratings & Dining Reviews
            </h3>
            <p className="text-xs text-neutral-400">
              Aggregated from authentic guest reviews submitted on table digital menus
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
            {data?.feedbackSummary.totalReviews || 0} Total Reviews
          </span>
        </div>

        {/* Feedback Scorecards & Rating Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Overall Experience */}
          <div className="p-4 rounded-xl bg-[#12141c] border border-[#1f212d] text-center space-y-1">
            <span className="text-[11px] font-mono uppercase text-neutral-400">Overall Experience</span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-3xl font-black font-mono text-white">
                {(data?.feedbackSummary.averageOverall || 0).toFixed(1)}
              </span>
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(data?.feedbackSummary.averageOverall || 0)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-neutral-700'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="text-[10px] text-neutral-500">Based on {data?.feedbackSummary.totalReviews || 0} reviews</p>
          </div>

          {/* Card 2: Food Rating */}
          <div className="p-4 rounded-xl bg-[#12141c] border border-[#1f212d] text-center space-y-1">
            <span className="text-[11px] font-mono uppercase text-neutral-400">Food & Flavor Quality</span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-3xl font-black font-mono text-[#ff6200]">
                {(data?.feedbackSummary.averageFood || 0).toFixed(1)}
              </span>
              <span className="text-amber-400 text-lg">★</span>
            </div>
            <p className="text-[10px] text-neutral-500">Culinary brigade rating</p>
          </div>

          {/* Card 3: Service Rating */}
          <div className="p-4 rounded-xl bg-[#12141c] border border-[#1f212d] text-center space-y-1">
            <span className="text-[11px] font-mono uppercase text-neutral-400">Hospitality & Service</span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-3xl font-black font-mono text-emerald-400">
                {(data?.feedbackSummary.averageService || 0).toFixed(1)}
              </span>
              <span className="text-amber-400 text-lg">★</span>
            </div>
            <p className="text-[10px] text-neutral-500">Floor server hospitality</p>
          </div>
        </div>

        {/* Recent Customer Reviews Stream */}
        <div className="space-y-3 pt-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
            Recent Written Guest Feedback
          </h4>

          {data?.recentReviews && data.recentReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.recentReviews.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl bg-[#11131a] border border-[#1e202a] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-white">
                        {r.customerName || 'Anonymous Diner'}
                      </span>
                      {r.tableNumber && (
                        <span className="text-[10px] text-neutral-500 ml-2">
                          Table #{r.tableNumber} {r.section ? `(${r.section})` : ''}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center text-amber-400 font-mono text-xs">
                      <span>{r.overallRating} ★</span>
                    </div>
                  </div>

                  {r.writtenReview ? (
                    <p className="text-neutral-300 text-xs italic bg-[#0c0d12] p-2.5 rounded-lg border border-[#1e2028]">
                      "{r.writtenReview}"
                    </p>
                  ) : (
                    <p className="text-neutral-500 text-[11px] italic">No written comment provided.</p>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-neutral-500 pt-1 border-t border-[#1a1c26]">
                    <span>
                      Food: {r.foodRating}★ • Service: {r.serviceRating}★
                    </span>
                    <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-[#10121a] border border-[#1e202a] text-neutral-500 text-xs">
              No customer feedback reviews submitted yet. Feedback submitted via digital menus will appear here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
