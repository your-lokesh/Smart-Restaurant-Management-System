"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerService = void 0;
const qrcode_1 = __importDefault(require("qrcode"));
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
const socket_server_js_1 = require("../socket/socket.server.js");
class CustomerService {
    /**
     * Fetch customer digital menu with table context and restaurant metadata
     */
    static async getCustomerMenu(tableIdOrNumber) {
        // Lookup table by ID or by tableNumber
        const isNum = !isNaN(Number(tableIdOrNumber));
        const table = await prisma_js_1.default.restaurantTable.findFirst({
            where: isNum
                ? { OR: [{ id: tableIdOrNumber }, { tableNumber: Number(tableIdOrNumber) }] }
                : { id: tableIdOrNumber },
            include: {
                assignedWaiter: {
                    select: { firstName: true, lastName: true },
                },
            },
        });
        if (!table) {
            throw new Error(`Invalid table QR code: Table '${tableIdOrNumber}' was not found.`);
        }
        // Fetch active categories with menu item counts
        const categories = await prisma_js_1.default.category.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: 'asc' },
            include: {
                _count: { select: { items: true } },
            },
        });
        // Fetch all menu items
        const items = await prisma_js_1.default.menuItem.findMany({
            orderBy: [{ categoryId: 'asc' }, { displayOrder: 'asc' }],
            include: {
                category: {
                    select: { id: true, name: true, slug: true },
                },
            },
        });
        // Fetch restaurant settings for branding & tax rate
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        return {
            table: {
                id: table.id,
                tableNumber: table.tableNumber,
                name: table.name || `Table ${table.tableNumber}`,
                section: table.section,
                capacity: table.capacity,
                status: table.status,
                waiterName: table.assignedWaiter
                    ? `${table.assignedWaiter.firstName} ${table.assignedWaiter.lastName}`
                    : 'Dedicated Floor Server',
            },
            restaurant: {
                name: settings?.restaurantName || 'Aura Grand Bistro',
                tagline: settings?.tagline || 'Fine Dining & Modern Gastronomy',
                address: settings?.address || '450 Culinary Boulevard',
                phone: settings?.phone || '+1 (555) 839-2041',
                currency: settings?.currency || 'INR',
                currencySymbol: settings?.currencySymbol || '₹',
                taxRate: settings?.taxRate || 5.0, // 5% GST
                openingHours: settings?.openingHours || '11:00 AM - 11:30 PM',
            },
            categories,
            items,
        };
    }
    /**
     * Generate QR Code for a given table
     */
    static async generateTableQR(tableId, customBaseUrl) {
        const table = await prisma_js_1.default.restaurantTable.findUnique({
            where: { id: tableId },
        });
        if (!table) {
            throw new Error(`Table with ID '${tableId}' not found.`);
        }
        const baseUrl = customBaseUrl || process.env.FRONTEND_URL || 'http://localhost:5173';
        // Table-specific ordering URL
        const menuUrl = `${baseUrl}/menu/${table.id}`;
        // Generate high-resolution Data URL QR Code with dark styling
        const qrDataUrl = await qrcode_1.default.toDataURL(menuUrl, {
            errorCorrectionLevel: 'H',
            margin: 2,
            width: 400,
            color: {
                dark: '#07080a',
                light: '#ffffff',
            },
        });
        return {
            tableId: table.id,
            tableNumber: table.tableNumber,
            name: table.name || `Table ${table.tableNumber}`,
            section: table.section,
            menuUrl,
            qrDataUrl,
        };
    }
    /**
     * Place customer order with full database transaction and availability validation
     */
    static async placeOrder(dto) {
        const { tableId, customerName, customerPhone, specialNotes, items } = dto;
        if (!tableId || !tableId.trim()) {
            throw new Error('Table ID is required to place an order.');
        }
        if (!items || !Array.isArray(items) || items.length === 0) {
            throw new Error('Your cart is empty. Please select at least one dish.');
        }
        // 1. Validate Table exists
        const isNum = !isNaN(Number(tableId));
        const table = await prisma_js_1.default.restaurantTable.findFirst({
            where: isNum
                ? { OR: [{ id: tableId }, { tableNumber: Number(tableId) }] }
                : { id: tableId },
        });
        if (!table) {
            throw new Error(`Table '${tableId}' does not exist or has been removed.`);
        }
        // 2. Validate all Menu Items exist and are Available (not 86-ed)
        const menuItemIds = items.map((i) => i.menuItemId);
        const dbMenuItems = await prisma_js_1.default.menuItem.findMany({
            where: { id: { in: menuItemIds } },
        });
        if (dbMenuItems.length !== menuItemIds.length) {
            throw new Error('One or more dishes in your cart could not be found.');
        }
        // Check availability
        for (const requestedItem of items) {
            if (requestedItem.quantity < 1) {
                throw new Error('Item quantity must be at least 1.');
            }
            const dbItem = dbMenuItems.find((i) => i.id === requestedItem.menuItemId);
            if (!dbItem)
                continue;
            if (!dbItem.isAvailable) {
                throw new Error(`"${dbItem.name}" is currently sold out (86'd) and cannot be ordered. Please remove it from your cart.`);
            }
        }
        // 3. Compute Server-Authoritative Totals in INR
        const settings = await prisma_js_1.default.restaurantSettings.findFirst();
        const taxRate = settings?.taxRate || 5.0; // 5% GST
        let subtotal = 0;
        let maxPrepTime = 15;
        const preparedOrderItems = items.map((requestedItem) => {
            const dbItem = dbMenuItems.find((i) => i.id === requestedItem.menuItemId);
            const itemSubtotal = dbItem.price * requestedItem.quantity;
            subtotal += itemSubtotal;
            if (dbItem.prepTimeMinutes > maxPrepTime) {
                maxPrepTime = dbItem.prepTimeMinutes;
            }
            return {
                menuItemId: dbItem.id,
                name: dbItem.name,
                price: dbItem.price,
                quantity: requestedItem.quantity,
                specialNotes: requestedItem.specialNotes?.trim() || null,
            };
        });
        const tax = Math.round(subtotal * (taxRate / 100));
        const total = subtotal + tax;
        // 4. Execute Prisma ACID Transaction
        const result = await prisma_js_1.default.$transaction(async (tx) => {
            // Generate clean sequential/random order number e.g. ORD-1052
            const randomSuffix = Math.floor(1000 + Math.random() * 9000);
            const orderNumber = `ORD-${randomSuffix}`;
            // Create Order
            const newOrder = await tx.order.create({
                data: {
                    orderNumber,
                    tableId: table.id,
                    customerName: customerName?.trim() || null,
                    customerPhone: customerPhone?.trim() || null,
                    status: 'NEW',
                    orderType: 'DINE_IN',
                    specialNotes: specialNotes?.trim() || null,
                    subtotal,
                    tax,
                    total,
                    estimatedMinutes: maxPrepTime + 5,
                    items: {
                        create: preparedOrderItems.map((item) => ({
                            menuItemId: item.menuItemId,
                            name: item.name,
                            price: item.price,
                            quantity: item.quantity,
                            specialNotes: item.specialNotes,
                        })),
                    },
                },
                include: {
                    items: true,
                    table: true,
                },
            });
            // Update Table: Set activeOrderId and mark as OCCUPIED
            await tx.restaurantTable.update({
                where: { id: table.id },
                data: {
                    activeOrderId: newOrder.id,
                    status: 'OCCUPIED',
                    occupiedSince: table.occupiedSince || new Date(),
                    currentGuestCount: table.currentGuestCount > 0 ? table.currentGuestCount : 2,
                },
            });
            return newOrder;
        });
        const formatted = {
            id: result.id,
            orderNumber: result.orderNumber,
            tableId: table.id,
            tableNumber: table.tableNumber,
            tableName: table.name || `Table ${table.tableNumber}`,
            section: table.section,
            customerName: result.customerName,
            customerPhone: result.customerPhone,
            status: result.status,
            specialNotes: result.specialNotes,
            subtotal: result.subtotal,
            tax: result.tax,
            total: result.total,
            estimatedMinutes: maxPrepTime + 5,
            elapsedMinutes: 0,
            isDelayed: false,
            createdAt: result.createdAt.toISOString(),
            acceptedAt: null,
            preparedAt: null,
            readyAt: null,
            items: result.items.map((i) => {
                const dbItem = dbMenuItems.find((m) => m.id === i.menuItemId);
                return {
                    id: i.id,
                    menuItemId: i.menuItemId,
                    name: i.name,
                    price: i.price,
                    quantity: i.quantity,
                    specialNotes: i.specialNotes,
                    isVeg: dbItem ? dbItem.isVeg : true,
                    prepTimeMinutes: dbItem ? dbItem.prepTimeMinutes : 15,
                    categoryName: 'Kitchen',
                };
            }),
        };
        // Emit live event to Kitchen Display System and Floor Staff
        (0, socket_server_js_1.broadcastNewOrder)(formatted);
        return formatted;
    }
    /**
     * Get order details by order ID
     */
    static async getOrderDetails(orderId) {
        const order = await prisma_js_1.default.order.findUnique({
            where: { id: orderId },
            include: {
                items: true,
                table: true,
            },
        });
        if (!order) {
            throw new Error(`Order with ID '${orderId}' was not found.`);
        }
        return {
            id: order.id,
            orderNumber: order.orderNumber,
            tableId: order.tableId,
            tableNumber: order.table.tableNumber,
            tableName: order.table.name || `Table ${order.table.tableNumber}`,
            section: order.table.section,
            customerName: order.customerName,
            status: order.status,
            specialNotes: order.specialNotes,
            subtotal: order.subtotal,
            tax: order.tax,
            total: order.total,
            estimatedMinutes: 20,
            createdAt: order.createdAt.toISOString(),
            items: order.items.map((i) => ({
                id: i.id,
                menuItemId: i.menuItemId,
                name: i.name,
                price: i.price,
                quantity: i.quantity,
                specialNotes: i.specialNotes,
            })),
        };
    }
}
exports.CustomerService = CustomerService;
