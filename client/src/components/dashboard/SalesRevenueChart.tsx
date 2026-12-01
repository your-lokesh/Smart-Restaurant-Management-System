import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, DollarSign, ShoppingBag } from 'lucide-react';
import { SalesChartDataPoint } from '../../types/restaurant';

interface SalesRevenueChartProps {
  data: {
    today: SalesChartDataPoint[];
    weekly: SalesChartDataPoint[];
    monthly: SalesChartDataPoint[];
  };
}

type Timeframe = 'today' | 'weekly' | 'monthly';
type MetricView = 'sales' | 'orders';

export const SalesRevenueChart: React.FC<SalesRevenueChartProps> = ({ data }) => {
  const [timeframe, setTimeframe] = useState<Timeframe>('today');
  const [metricView, setMetricView] = useState<MetricView>('sales');

  const chartData = data[timeframe] || data.today;

  // Calculate totals for active timeframe
  const totalSales = chartData.reduce((acc, curr) => acc + curr.sales, 0);
  const totalOrders = chartData.reduce((acc, curr) => acc + curr.orders, 0);

  // Custom Dark Tooltip
  interface TooltipPayloadItem {
    name: string;
    value: number;
    payload: SalesChartDataPoint;
  }
  interface CustomTooltipProps {
    active?: boolean;
    payload?: TooltipPayloadItem[];
    label?: string;
  }

  const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      const p = payload[0].payload;
      return (
        <div className="bg-[#14161f] border border-[#272a39] p-3 rounded-xl shadow-2xl text-xs space-y-1.5 min-w-[160px]">
          <p className="font-bold text-white border-b border-[#222533] pb-1">{label}</p>
          <div className="flex items-center justify-between text-neutral-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#ff6200]" />
              Total Revenue:
            </span>
            <span className="font-mono font-bold text-white">${p.sales.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-neutral-400 text-[11px]">
            <span>Dine-In Sales:</span>
            <span className="font-mono text-neutral-300">${p.dineIn.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-neutral-400 text-[11px]">
            <span>Takeaway Sales:</span>
            <span className="font-mono text-neutral-300">${p.takeaway.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between pt-1 border-t border-[#222533] text-neutral-300">
            <span>Orders Dispatched:</span>
            <span className="font-mono font-bold text-[#ff771f]">{p.orders}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 rounded-2xl bg-[#12141c] border border-[#202330] shadow-card-dark">
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1b1e29]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#ff6200]" />
              Sales & Order Velocity
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#ff620018] text-[#ff8533] border border-[#ff620030]">
              LIVE STREAM
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            {timeframe === 'today' && 'Real-time hourly breakdown for current service shift'}
            {timeframe === 'weekly' && 'Last 7 days performance across dine-in & takeaway'}
            {timeframe === 'monthly' && 'Weekly revenue momentum for the active fiscal month'}
          </p>
        </div>

        {/* Controls: Timeframe selector and Metric Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Metric toggle */}
          <div className="flex items-center rounded-xl bg-[#0e1015] p-1 border border-[#1f222e]">
            <button
              onClick={() => setMetricView('sales')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                metricView === 'sales'
                  ? 'bg-[#ff6200] text-white shadow-glow-orange-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <DollarSign className="w-3.5 h-3.5" />
              Revenue
            </button>
            <button
              onClick={() => setMetricView('orders')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
                metricView === 'orders'
                  ? 'bg-[#ff6200] text-white shadow-glow-orange-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Orders
            </button>
          </div>

          {/* Timeframe pill tabs */}
          <div className="flex items-center rounded-xl bg-[#0e1015] p-1 border border-[#1f222e]">
            {(['today', 'weekly', 'monthly'] as Timeframe[]).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition ${
                  timeframe === tf
                    ? 'bg-[#1e212d] text-white border border-[#2f3346]'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 mb-2">
        <div className="px-3 py-2 rounded-xl bg-[#0e1015] border border-[#1d202a]">
          <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">
            Selected Revenue
          </span>
          <p className="text-lg font-bold text-white font-mono mt-0.5">
            ${totalSales.toLocaleString()}
          </p>
        </div>
        <div className="px-3 py-2 rounded-xl bg-[#0e1015] border border-[#1d202a]">
          <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">
            Total Orders
          </span>
          <p className="text-lg font-bold text-[#ff8533] font-mono mt-0.5">
            {totalOrders} <span className="text-xs font-normal text-neutral-400">orders</span>
          </p>
        </div>
        <div className="hidden sm:block px-3 py-2 rounded-xl bg-[#0e1015] border border-[#1d202a]">
          <span className="text-[10px] uppercase font-mono tracking-wider text-neutral-400">
            Avg per Order
          </span>
          <p className="text-lg font-bold text-white font-mono mt-0.5">
            ${(totalSales / (totalOrders || 1)).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="h-72 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="orangeArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff6200" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#ff6200" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f222d" vertical={false} />
            <XAxis
              dataKey="time"
              stroke="#525866"
              tickLine={false}
              tick={{ fill: '#808797', fontSize: 11 }}
            />
            <YAxis
              stroke="#525866"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#808797', fontSize: 11 }}
              tickFormatter={(val) => (metricView === 'sales' ? `$${val}` : `${val}`)}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey={metricView === 'sales' ? 'sales' : 'orders'}
              stroke="#ff6200"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#orangeArea)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
