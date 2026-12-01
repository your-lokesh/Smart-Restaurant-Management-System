"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
const feedback_service_js_1 = require("./feedback.service.js");
class AnalyticsService {
    /**
     * Helper: Parse Date Range Filter into Start and End Dates
     */
    static parseDateRange(filter) {
        const end = filter?.endDate ? new Date(filter.endDate) : new Date();
        // Set to end of day if end date was provided as YYYY-MM-DD
        if (filter?.endDate && !filter.endDate.includes('T')) {
            end.setHours(23, 59, 59, 999);
        }
        const range = filter?.range || '7d';
        let start;
        if (filter?.startDate) {
            start = new Date(filter.startDate);
            if (!filter.startDate.includes('T')) {
                start.setHours(0, 0, 0, 0);
            }
            return { start, end, rangeLabel: 'custom' };
        }
        const now = new Date();
        switch (range) {
            case 'today':
                start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
                break;
            case '7d':
                start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case '30d':
                start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
                break;
            case 'all':
                start = new Date(2020, 0, 1);
                break;
            default:
                start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
        }
        return { start, end, rangeLabel: range };
    }
    /**
     * Compute Complete Analytics Overview from Real Database Data
     */
    static async getAnalyticsOverview(filter) {
        const { start, end, rangeLabel } = this.parseDateRange(filter);
        // 1. Revenue Calculations from Database (Payment & Bill)
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const [allCompletedPayments, periodOrders, allCategories, allMenuItems, allTables, feedbackSummary, recentReviews] = await Promise.all([
            prisma_js_1.default.payment.findMany({
                where: { status: 'COMPLETED' },
                orderBy: { createdAt: 'asc' },
            }),
            prisma_js_1.default.order.findMany({
                where: {
                    createdAt: { gte: start, lte: end },
                    status: { not: 'CANCELLED' },
                },
                include: {
                    items: { include: { menuItem: { include: { category: true } } } },
                    bill: true,
                },
            }),
            prisma_js_1.default.category.findMany({ include: { items: true } }),
            prisma_js_1.default.menuItem.findMany({ include: { category: true } }),
            prisma_js_1.default.restaurantTable.findMany(),
            feedback_service_js_1.FeedbackService.getFeedbackSummary(start, end),
            feedback_service_js_1.FeedbackService.getRecentReviews(10, start, end),
        ]);
        // Daily revenue (today)
        const dailyRevenue = Math.round(allCompletedPayments
            .filter((p) => p.createdAt >= todayStart)
            .reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
        // Weekly revenue (last 7 days)
        const weeklyRevenue = Math.round(allCompletedPayments
            .filter((p) => p.createdAt >= sevenDaysAgo)
            .reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
        // Monthly revenue (last 30 days)
        const monthlyRevenue = Math.round(allCompletedPayments
            .filter((p) => p.createdAt >= thirtyDaysAgo)
            .reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
        // Period revenue
        const periodPayments = allCompletedPayments.filter((p) => p.createdAt >= start && p.createdAt <= end);
        const periodPaymentRevenue = Math.round(periodPayments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
        // Fallback: If payments are not yet settled, compute from order subtotals in range
        const periodOrderRevenue = Math.round(periodOrders.reduce((sum, o) => sum + (o.bill ? o.bill.finalAmount : o.total), 0) * 100) / 100;
        const periodRevenue = periodPaymentRevenue > 0 ? periodPaymentRevenue : periodOrderRevenue;
        const totalOrders = periodOrders.length;
        const completedOrders = periodOrders.filter((o) => o.status === 'COMPLETED' || o.status === 'SERVED');
        const completedOrdersCount = completedOrders.length > 0 ? completedOrders.length : Math.max(1, totalOrders);
        const averageOrderValue = totalOrders > 0 ? Math.round((periodRevenue / totalOrders) * 100) / 100 : 0;
        // 2. Table Occupancy Stats (Live state from SQLite)
        const totalTables = allTables.length;
        const occupiedTables = allTables.filter((t) => t.status === 'OCCUPIED').length;
        const availableTables = allTables.filter((t) => t.status === 'AVAILABLE').length;
        const reservedTables = allTables.filter((t) => t.status === 'RESERVED').length;
        const cleaningTables = allTables.filter((t) => t.status === 'CLEANING').length;
        const occupancyRate = totalTables > 0 ? Math.round((occupiedTables / totalTables) * 100) : 0;
        const totalCapacity = allTables.reduce((sum, t) => sum + t.capacity, 0);
        const currentGuestsSeated = allTables.reduce((sum, t) => sum + t.currentGuestCount, 0);
        const tableOccupancy = {
            totalTables,
            occupiedTables,
            availableTables,
            reservedTables,
            cleaningTables,
            occupancyRate,
            totalCapacity,
            currentGuestsSeated,
        };
        // 3. Payment Statistics Breakdown
        const cashPayments = periodPayments.filter((p) => p.paymentMethod === 'CASH');
        const upiPayments = periodPayments.filter((p) => p.paymentMethod === 'SIMULATED_UPI');
        const cashTotal = Math.round(cashPayments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
        const upiTotal = Math.round(upiPayments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
        const totalCollected = Math.round((cashTotal + upiTotal) * 100) / 100;
        const cashPercentage = totalCollected > 0 ? Math.round((cashTotal / totalCollected) * 100) : 50;
        const upiPercentage = totalCollected > 0 ? Math.round((upiTotal / totalCollected) * 100) : 50;
        const cashStats = {
            method: 'CASH',
            totalAmount: cashTotal,
            transactionCount: cashPayments.length,
            percentage: cashPercentage,
        };
        const upiStats = {
            method: 'SIMULATED_UPI',
            totalAmount: upiTotal,
            transactionCount: upiPayments.length,
            percentage: upiPercentage,
        };
        // 4. Food Performance: Best-Selling & Least-Selling Dishes
        // Aggregate all order items within filtered period
        const dishSalesMap = new Map();
        periodOrders.forEach((order) => {
            order.items.forEach((item) => {
                const existing = dishSalesMap.get(item.menuItemId) || { quantity: 0, revenue: 0 };
                dishSalesMap.set(item.menuItemId, {
                    quantity: existing.quantity + item.quantity,
                    revenue: Math.round((existing.revenue + item.price * item.quantity) * 100) / 100,
                });
            });
        });
        const allDishesPerformance = allMenuItems.map((dish) => {
            const sales = dishSalesMap.get(dish.id) || { quantity: 0, revenue: 0 };
            return {
                id: dish.id,
                name: dish.name,
                categoryName: dish.category?.name || 'Uncategorized',
                price: dish.price,
                quantitySold: sales.quantity,
                revenue: sales.revenue,
            };
        });
        // Best-selling foods: highest quantity sold (take top 5)
        const bestSellingFoods = [...allDishesPerformance]
            .sort((a, b) => b.quantitySold - a.quantitySold || b.revenue - a.revenue)
            .slice(0, 5);
        // Least-selling foods: lowest quantity sold (take 5)
        const leastSellingFoods = [...allDishesPerformance]
            .sort((a, b) => a.quantitySold - b.quantitySold || a.revenue - b.revenue)
            .slice(0, 5);
        // 5. Category-Wise Revenue Breakdown
        const categorySalesMap = new Map();
        allCategories.forEach((cat) => {
            categorySalesMap.set(cat.id, { name: cat.name, quantity: 0, revenue: 0 });
        });
        periodOrders.forEach((order) => {
            order.items.forEach((item) => {
                const catId = item.menuItem?.categoryId;
                if (catId && categorySalesMap.has(catId)) {
                    const existing = categorySalesMap.get(catId);
                    categorySalesMap.set(catId, {
                        name: existing.name,
                        quantity: existing.quantity + item.quantity,
                        revenue: Math.round((existing.revenue + item.price * item.quantity) * 100) / 100,
                    });
                }
            });
        });
        const totalCategoryRevenue = Array.from(categorySalesMap.values()).reduce((sum, c) => sum + c.revenue, 0);
        const categoryRevenue = Array.from(categorySalesMap.entries()).map(([id, data]) => ({
            categoryId: id,
            categoryName: data.name,
            quantitySold: data.quantity,
            revenue: data.revenue,
            percentage: totalCategoryRevenue > 0 ? Math.round((data.revenue / totalCategoryRevenue) * 100) : 0,
        })).sort((a, b) => b.revenue - a.revenue);
        // 6. Revenue Trend Time-Series for Recharts
        // Build daily buckets from start to end (capped at 30 days for clarity)
        const revenueTrend = [];
        const bucketStart = new Date(start);
        bucketStart.setHours(0, 0, 0, 0);
        const bucketEnd = new Date(end);
        bucketEnd.setHours(23, 59, 59, 999);
        const dayDiff = Math.max(1, Math.min(30, Math.ceil((bucketEnd.getTime() - bucketStart.getTime()) / (1000 * 60 * 60 * 24))));
        for (let i = dayDiff - 1; i >= 0; i--) {
            const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
            const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
            const dayPayments = allCompletedPayments.filter((p) => p.createdAt >= dayStart && p.createdAt <= dayEnd);
            const dayCash = dayPayments.filter((p) => p.paymentMethod === 'CASH').reduce((sum, p) => sum + p.amount, 0);
            const dayUpi = dayPayments.filter((p) => p.paymentMethod === 'SIMULATED_UPI').reduce((sum, p) => sum + p.amount, 0);
            const dayOrders = periodOrders.filter((o) => o.createdAt >= dayStart && o.createdAt <= dayEnd);
            const dayRevenue = dayPayments.length > 0
                ? Math.round((dayCash + dayUpi) * 100) / 100
                : Math.round(dayOrders.reduce((sum, o) => sum + o.total, 0) * 100) / 100;
            revenueTrend.push({
                date: dayStart.toISOString().slice(0, 10),
                label: dayStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                revenue: dayRevenue,
                orders: dayOrders.length,
                cashRevenue: Math.round(dayCash * 100) / 100,
                upiRevenue: Math.round(dayUpi * 100) / 100,
            });
        }
        return {
            filter: {
                range: rangeLabel,
                startDate: start.toISOString(),
                endDate: end.toISOString(),
            },
            metrics: {
                dailyRevenue,
                weeklyRevenue,
                monthlyRevenue,
                periodRevenue,
                totalOrders,
                completedOrdersCount,
                averageOrderValue,
            },
            tableOccupancy,
            paymentStatistics: {
                cash: cashStats,
                simulatedUpi: upiStats,
                totalCollected,
                totalTransactions: periodPayments.length,
            },
            categoryRevenue,
            bestSellingFoods,
            leastSellingFoods,
            revenueTrend,
            feedbackSummary,
            recentReviews,
        };
    }
    /**
     * 7. Export Sales Report to CSV
     */
    static async exportSalesReportCsv(filter) {
        const { start, end } = this.parseDateRange(filter);
        const bills = await prisma_js_1.default.bill.findMany({
            where: { createdAt: { gte: start, lte: end } },
            include: { table: true, order: true },
            orderBy: { createdAt: 'desc' },
        });
        const headers = [
            'Invoice No',
            'Date',
            'Table',
            'Section',
            'Order No',
            'Food Subtotal (INR)',
            'Discount (INR)',
            'Taxable (INR)',
            'Total GST (INR)',
            'Service Charge (INR)',
            'Final Amount (INR)',
            'Paid Amount (INR)',
            'Balance (INR)',
            'Status',
        ];
        const rows = bills.map((b) => [
            `"${b.invoiceNumber}"`,
            `"${b.createdAt.toISOString()}"`,
            `"Table #${b.table.tableNumber}"`,
            `"${b.table.section}"`,
            `"${b.order.orderNumber}"`,
            b.foodSubtotal.toFixed(2),
            b.discountAmount.toFixed(2),
            b.taxableAmount.toFixed(2),
            b.totalGst.toFixed(2),
            b.serviceChargeAmount.toFixed(2),
            b.finalAmount.toFixed(2),
            b.paidAmount.toFixed(2),
            b.balanceAmount.toFixed(2),
            `"${b.status}"`,
        ]);
        return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }
    /**
     * 8. Export Dish Performance Report to CSV
     */
    static async exportDishPerformanceCsv(filter) {
        const { start, end } = this.parseDateRange(filter);
        const [menuItems, orders] = await Promise.all([
            prisma_js_1.default.menuItem.findMany({ include: { category: true } }),
            prisma_js_1.default.order.findMany({
                where: { createdAt: { gte: start, lte: end }, status: { not: 'CANCELLED' } },
                include: { items: true },
            }),
        ]);
        const salesMap = new Map();
        orders.forEach((o) => {
            o.items.forEach((item) => {
                const prev = salesMap.get(item.menuItemId) || { qty: 0, rev: 0 };
                salesMap.set(item.menuItemId, {
                    qty: prev.qty + item.quantity,
                    rev: prev.rev + item.price * item.quantity,
                });
            });
        });
        const headers = ['Dish Name', 'Category', 'Unit Price (INR)', 'Quantity Sold', 'Total Revenue (INR)', 'In Stock'];
        const rows = menuItems.map((dish) => {
            const s = salesMap.get(dish.id) || { qty: 0, rev: 0 };
            return [
                `"${dish.name.replace(/"/g, '""')}"`,
                `"${dish.category?.name || 'Uncategorized'}"`,
                dish.price.toFixed(2),
                s.qty,
                s.rev.toFixed(2),
                dish.isAvailable ? 'YES' : 'NO',
            ];
        });
        return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }
    /**
     * 9. Export Customer Reviews Report to CSV
     */
    static async exportFeedbackCsv(filter) {
        const { start, end } = this.parseDateRange(filter);
        const reviews = await prisma_js_1.default.customerFeedback.findMany({
            where: { createdAt: { gte: start, lte: end } },
            include: { table: true, order: true },
            orderBy: { createdAt: 'desc' },
        });
        const headers = [
            'Feedback ID',
            'Date',
            'Table',
            'Guest Name',
            'Overall Rating (1-5)',
            'Food Rating (1-5)',
            'Service Rating (1-5)',
            'Written Review',
        ];
        const rows = reviews.map((r) => [
            `"${r.id}"`,
            `"${r.createdAt.toISOString()}"`,
            r.table ? `"Table #${r.table.tableNumber}"` : '"N/A"',
            `"${(r.customerName || 'Anonymous').replace(/"/g, '""')}"`,
            r.overallRating,
            r.foodRating,
            r.serviceRating,
            `"${(r.writtenReview || '').replace(/"/g, '""')}"`,
        ]);
        return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }
}
exports.AnalyticsService = AnalyticsService;
