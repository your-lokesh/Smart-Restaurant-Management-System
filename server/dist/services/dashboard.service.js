"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
class DashboardService {
    static async getDashboardStats() {
        // Read live table states from SQLite
        let dbTables = [];
        try {
            dbTables = await prisma_js_1.default.restaurantTable.findMany({
                include: { assignedWaiter: true },
                orderBy: { tableNumber: 'asc' },
            });
        }
        catch {
            dbTables = [];
        }
        const totalTables = dbTables.length > 0 ? dbTables.length : 24;
        const activeTables = dbTables.length > 0 ? dbTables.filter((t) => t.status === 'OCCUPIED').length : 18;
        const occupancyRate = Math.round((activeTables / totalTables) * 100);
        const formattedTables = dbTables.length > 0
            ? dbTables.map((t) => ({
                tableNumber: t.tableNumber,
                capacity: t.capacity,
                status: t.status.toLowerCase(),
                currentOrderId: t.activeOrderId || undefined,
                guestCount: t.currentGuestCount,
                occupiedSince: t.occupiedSince ? 'Active' : t.reservationNotes ? 'Reserved' : undefined,
                serverName: t.assignedWaiter ? t.assignedWaiter.firstName : undefined,
            }))
            : [
                { tableNumber: 1, capacity: 2, status: 'occupied', currentOrderId: 'ord-1041', guestCount: 2, occupiedSince: '45m ago', serverName: 'Liam' },
                { tableNumber: 2, capacity: 4, status: 'cleaning', guestCount: 0, serverName: 'Noah' },
                { tableNumber: 3, capacity: 4, status: 'available', guestCount: 0 },
                { tableNumber: 4, capacity: 6, status: 'occupied', currentOrderId: 'ord-1049', guestCount: 5, occupiedSince: '12m ago', serverName: 'Sarah' },
                { tableNumber: 5, capacity: 2, status: 'reserved', guestCount: 0, occupiedSince: 'Reserved 20:30' },
                { tableNumber: 6, capacity: 2, status: 'available', guestCount: 0 },
                { tableNumber: 7, capacity: 4, status: 'occupied', currentOrderId: 'ord-1047', guestCount: 4, occupiedSince: '35m ago', serverName: 'Maya' },
                { tableNumber: 8, capacity: 8, status: 'occupied', currentOrderId: 'ord-1043', guestCount: 7, occupiedSince: '50m ago', serverName: 'Sarah' },
                { tableNumber: 9, capacity: 4, status: 'available', guestCount: 0 },
                { tableNumber: 10, capacity: 2, status: 'occupied', currentOrderId: 'ord-1042', guestCount: 2, occupiedSince: '20m ago', serverName: 'Liam' },
                { tableNumber: 11, capacity: 4, status: 'reserved', guestCount: 0, occupiedSince: 'Reserved 21:00' },
                { tableNumber: 12, capacity: 6, status: 'occupied', currentOrderId: 'ord-1048', guestCount: 4, occupiedSince: '28m ago', serverName: 'Noah' },
            ];
        return {
            summary: {
                todayRevenue: 4892.50,
                todayGrowthPercentage: 14.8,
                weeklyRevenue: 34150.00,
                monthlyRevenue: 142800.00,
                averageOrderValue: 46.60,
                aovGrowthPercentage: 6.2,
                totalOrdersToday: 105,
                ordersGrowthPercentage: 12.5,
                activeTablesCount: activeTables,
                totalTablesCount: totalTables,
                occupancyRate,
            },
            salesChart: {
                today: [
                    { time: '11:00 AM', sales: 420, orders: 11, dineIn: 320, takeaway: 100 },
                    { time: '12:00 PM', sales: 780, orders: 18, dineIn: 600, takeaway: 180 },
                    { time: '01:00 PM', sales: 1120, orders: 25, dineIn: 880, takeaway: 240 },
                    { time: '02:00 PM', sales: 650, orders: 14, dineIn: 510, takeaway: 140 },
                    { time: '03:00 PM', sales: 290, orders: 7, dineIn: 200, takeaway: 90 },
                    { time: '04:00 PM', sales: 210, orders: 5, dineIn: 150, takeaway: 60 },
                    { time: '05:00 PM', sales: 480, orders: 10, dineIn: 380, takeaway: 100 },
                    { time: '06:00 PM', sales: 940, orders: 20, dineIn: 760, takeaway: 180 },
                    { time: '07:00 PM', sales: 1350, orders: 28, dineIn: 1100, takeaway: 250 },
                    { time: '08:00 PM', sales: 1680, orders: 34, dineIn: 1420, takeaway: 260 },
                    { time: '09:00 PM', sales: 1240, orders: 24, dineIn: 1020, takeaway: 220 },
                    { time: '10:00 PM', sales: 530, orders: 12, dineIn: 410, takeaway: 120 },
                ],
                weekly: [
                    { time: 'Mon', sales: 3850, orders: 82, dineIn: 2900, takeaway: 950 },
                    { time: 'Tue', sales: 4120, orders: 89, dineIn: 3100, takeaway: 1020 },
                    { time: 'Wed', sales: 4690, orders: 98, dineIn: 3600, takeaway: 1090 },
                    { time: 'Thu', sales: 4420, orders: 94, dineIn: 3400, takeaway: 1020 },
                    { time: 'Fri', sales: 6280, orders: 135, dineIn: 4980, takeaway: 1300 },
                    { time: 'Sat', sales: 7450, orders: 162, dineIn: 6100, takeaway: 1350 },
                    { time: 'Sun', sales: 6890, orders: 148, dineIn: 5520, takeaway: 1370 },
                ],
                monthly: [
                    { time: 'Week 1', sales: 31200, orders: 680, dineIn: 24500, takeaway: 6700 },
                    { time: 'Week 2', sales: 33400, orders: 720, dineIn: 26100, takeaway: 7300 },
                    { time: 'Week 3', sales: 35800, orders: 785, dineIn: 28400, takeaway: 7400 },
                    { time: 'Week 4', sales: 38900, orders: 840, dineIn: 31200, takeaway: 7700 },
                ],
            },
            recentOrders: [
                {
                    id: 'ord-1049',
                    orderNumber: '#ORD-1049',
                    tableNumber: 4,
                    customerName: 'Marcus Vance',
                    items: [
                        { id: 'item-1', name: 'Smoked Truffle Ribeye', quantity: 1, unitPrice: 58.00, category: 'Mains' },
                        { id: 'item-2', name: 'Cabernet Sauvignon', quantity: 2, unitPrice: 18.00, category: 'Beverages' },
                        { id: 'item-3', name: 'Roasted Asparagus', quantity: 1, unitPrice: 14.00, category: 'Sides' },
                    ],
                    totalAmount: 108.00,
                    taxAmount: 9.72,
                    discountAmount: 0.00,
                    finalAmount: 117.72,
                    status: 'preparing',
                    paymentStatus: 'paid',
                    orderType: 'dine-in',
                    createdAt: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
                    notes: 'Steak cooked medium-rare, dressing on the side.',
                },
                {
                    id: 'ord-1048',
                    orderNumber: '#ORD-1048',
                    tableNumber: 12,
                    customerName: 'Elena Rostova',
                    items: [
                        { id: 'item-4', name: 'Pan-Seared Chilean Seabass', quantity: 2, unitPrice: 46.00, category: 'Mains' },
                        { id: 'item-5', name: 'Wild Mushroom Risotto', quantity: 1, unitPrice: 28.00, category: 'Mains' },
                        { id: 'item-6', name: 'Sparkling Mineral Water', quantity: 2, unitPrice: 7.50, category: 'Beverages' },
                    ],
                    totalAmount: 135.00,
                    taxAmount: 12.15,
                    discountAmount: 10.00,
                    finalAmount: 137.15,
                    status: 'served',
                    paymentStatus: 'paid',
                    orderType: 'dine-in',
                    createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
                },
                {
                    id: 'ord-1047',
                    orderNumber: '#ORD-1047',
                    tableNumber: 7,
                    customerName: 'David Chen',
                    items: [
                        { id: 'item-7', name: 'Wagyu Smash Burger Trio', quantity: 2, unitPrice: 26.00, category: 'Mains' },
                        { id: 'item-8', name: 'Parmesan Truffle Fries', quantity: 2, unitPrice: 12.00, category: 'Sides' },
                        { id: 'item-9', name: 'Craft IPA Pint', quantity: 2, unitPrice: 9.00, category: 'Beverages' },
                    ],
                    totalAmount: 94.00,
                    taxAmount: 8.46,
                    discountAmount: 0.00,
                    finalAmount: 102.46,
                    status: 'ready',
                    paymentStatus: 'paid',
                    orderType: 'dine-in',
                    createdAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
                },
                {
                    id: 'ord-1046',
                    orderNumber: '#ORD-1046',
                    tableNumber: 19,
                    customerName: 'Sophia Miller',
                    items: [
                        { id: 'item-10', name: 'Wood-fired Burrata Margherita', quantity: 1, unitPrice: 24.00, category: 'Pizza' },
                        { id: 'item-11', name: 'Arugula Citrus Salad', quantity: 1, unitPrice: 16.00, category: 'Salads' },
                        { id: 'item-12', name: 'Fresh Blood Orange Spritz', quantity: 2, unitPrice: 13.00, category: 'Cocktails' },
                    ],
                    totalAmount: 66.00,
                    taxAmount: 5.94,
                    discountAmount: 0.00,
                    finalAmount: 71.94,
                    status: 'pending',
                    paymentStatus: 'unpaid',
                    orderType: 'dine-in',
                    createdAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                },
                {
                    id: 'ord-1045',
                    orderNumber: '#ORD-1045',
                    tableNumber: 2,
                    customerName: 'Alexander Hayes',
                    items: [
                        { id: 'item-13', name: 'Charred Octopus Carpaccio', quantity: 1, unitPrice: 29.00, category: 'Appetizers' },
                        { id: 'item-14', name: 'Lobster Ravioli in Saffron Broth', quantity: 2, unitPrice: 38.00, category: 'Mains' },
                        { id: 'item-15', name: 'Dark Chocolate Fondant', quantity: 2, unitPrice: 15.00, category: 'Desserts' },
                    ],
                    totalAmount: 135.00,
                    taxAmount: 12.15,
                    discountAmount: 15.00,
                    finalAmount: 132.15,
                    status: 'paid',
                    paymentStatus: 'paid',
                    orderType: 'dine-in',
                    createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
                },
                {
                    id: 'ord-1044',
                    orderNumber: '#ORD-1044',
                    tableNumber: 0,
                    customerName: 'Jessica Taylor (Takeaway)',
                    items: [
                        { id: 'item-16', name: 'Braised Short Rib Bao (4 pcs)', quantity: 2, unitPrice: 22.00, category: 'Appetizers' },
                        { id: 'item-17', name: 'Kimchi Fried Rice with Pork Belly', quantity: 2, unitPrice: 21.00, category: 'Mains' },
                    ],
                    totalAmount: 86.00,
                    taxAmount: 7.74,
                    discountAmount: 0.00,
                    finalAmount: 93.74,
                    status: 'ready',
                    paymentStatus: 'paid',
                    orderType: 'takeaway',
                    createdAt: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
                    updatedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
                },
            ],
            tables: formattedTables,
            popularDishes: [
                { id: 'pop-1', name: 'Smoked Truffle Ribeye', category: 'Steaks', orderCount: 48, revenue: 2784, inStock: true },
                { id: 'pop-2', name: 'Pan-Seared Chilean Seabass', category: 'Seafood', orderCount: 42, revenue: 1932, inStock: true },
                { id: 'pop-3', name: 'Wood-fired Burrata Margherita', category: 'Pizzas', orderCount: 39, revenue: 936, inStock: true },
                { id: 'pop-4', name: 'Lobster Ravioli in Saffron', category: 'Pasta', orderCount: 34, revenue: 1292, inStock: true },
                { id: 'pop-5', name: 'Wagyu Smash Burger Trio', category: 'Burgers', orderCount: 31, revenue: 806, inStock: true },
            ],
        };
    }
}
exports.DashboardService = DashboardService;
