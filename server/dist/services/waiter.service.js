"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WaiterService = void 0;
const prisma_js_1 = __importDefault(require("../db/prisma.js"));
const socket_server_js_1 = require("../socket/socket.server.js");
const kitchen_service_js_1 = require("./kitchen.service.js");
class WaiterService {
    /**
     * Helper to format ServiceRequest with elapsed minutes
     */
    static formatRequest(req) {
        const elapsedMinutes = Math.max(0, Math.floor((Date.now() - new Date(req.createdAt).getTime()) / 60000));
        return {
            id: req.id,
            tableId: req.tableId,
            tableNumber: req.table.tableNumber,
            tableName: req.table.name || `Table ${req.table.tableNumber}`,
            section: req.table.section,
            requestType: req.requestType,
            status: req.status,
            notes: req.notes,
            assignedStaffId: req.assignedStaffId,
            assignedStaffName: req.assignedStaff
                ? `${req.assignedStaff.firstName} ${req.assignedStaff.lastName}`
                : null,
            elapsedMinutes,
            createdAt: req.createdAt.toISOString(),
            resolvedAt: req.resolvedAt ? req.resolvedAt.toISOString() : null,
        };
    }
    /**
     * Customer submits an assistance request from dining table
     */
    static async createCustomerRequest(tableIdOrNumber, requestType, notes) {
        const validTypes = ['CALL_WAITER', 'WATER', 'BILL', 'GENERAL'];
        if (!validTypes.includes(requestType)) {
            throw new Error(`Invalid request type '${requestType}'. Allowed: ${validTypes.join(', ')}`);
        }
        // Lookup table
        const isNum = !isNaN(Number(tableIdOrNumber));
        const table = await prisma_js_1.default.restaurantTable.findFirst({
            where: isNum
                ? { OR: [{ id: tableIdOrNumber }, { tableNumber: Number(tableIdOrNumber) }] }
                : { id: tableIdOrNumber },
            include: { assignedWaiter: true },
        });
        if (!table) {
            throw new Error(`Table '${tableIdOrNumber}' was not found.`);
        }
        // Create ServiceRequest in SQLite
        const newReq = await prisma_js_1.default.serviceRequest.create({
            data: {
                tableId: table.id,
                requestType,
                status: 'PENDING',
                notes: notes?.trim() || null,
                assignedStaffId: table.assignedWaiterId || null,
            },
            include: {
                table: true,
                assignedStaff: true,
            },
        });
        const dto = WaiterService.formatRequest(newReq);
        // Real-Time Socket.IO broadcast to all Waiter & Staff terminals
        (0, socket_server_js_1.broadcastServiceRequestCreated)({
            id: dto.id,
            tableId: dto.tableId,
            tableNumber: dto.tableNumber,
            tableName: dto.tableName,
            section: dto.section,
            requestType: dto.requestType,
            status: dto.status,
            notes: dto.notes,
            assignedStaffId: dto.assignedStaffId,
            assignedStaffName: dto.assignedStaffName,
            createdAt: dto.createdAt,
            updatedAt: dto.createdAt,
        });
        return dto;
    }
    /**
     * Query customer assistance requests
     */
    static async getRequests(statusFilter, tableId) {
        let whereClause = {};
        if (tableId) {
            whereClause.tableId = tableId;
        }
        if (statusFilter && statusFilter !== 'ALL') {
            if (statusFilter === 'ACTIVE') {
                whereClause.status = { in: ['PENDING', 'ACKNOWLEDGED'] };
            }
            else {
                whereClause.status = statusFilter;
            }
        }
        const requests = await prisma_js_1.default.serviceRequest.findMany({
            where: whereClause,
            include: {
                table: true,
                assignedStaff: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return requests.map(WaiterService.formatRequest);
    }
    /**
     * Waiter accepts (ACKNOWLEDGED) or completes (RESOLVED) a customer request
     */
    static async updateRequestStatus(requestId, status, staffId) {
        const existing = await prisma_js_1.default.serviceRequest.findUnique({
            where: { id: requestId },
            include: { table: true },
        });
        if (!existing) {
            throw new Error(`Service request '${requestId}' was not found.`);
        }
        const now = new Date();
        const updateData = {
            status,
            updatedAt: now,
        };
        if (status === 'RESOLVED') {
            updateData.resolvedAt = now;
        }
        if (staffId) {
            updateData.assignedStaffId = staffId;
        }
        const updated = await prisma_js_1.default.serviceRequest.update({
            where: { id: requestId },
            data: updateData,
            include: {
                table: true,
                assignedStaff: true,
            },
        });
        const dto = WaiterService.formatRequest(updated);
        // Broadcast updated status via Socket.IO
        (0, socket_server_js_1.broadcastServiceRequestUpdated)({
            id: dto.id,
            tableId: dto.tableId,
            tableNumber: dto.tableNumber,
            tableName: dto.tableName,
            section: dto.section,
            requestType: dto.requestType,
            status: dto.status,
            notes: dto.notes,
            assignedStaffId: dto.assignedStaffId,
            assignedStaffName: dto.assignedStaffName,
            createdAt: dto.createdAt,
            updatedAt: now.toISOString(),
        });
        return dto;
    }
    /**
     * Fetch Waiter Floor Overview (Assigned tables, active orders, and service requests)
     */
    static async getTablesOverview(userId, assignedOnly = false) {
        // Find staff profile for logged-in user if available
        const staff = await prisma_js_1.default.staff.findUnique({
            where: { userId },
        });
        let whereClause = {};
        if (assignedOnly && staff) {
            whereClause.assignedWaiterId = staff.id;
        }
        const tables = await prisma_js_1.default.restaurantTable.findMany({
            where: whereClause,
            include: {
                assignedWaiter: true,
                orders: {
                    where: {
                        status: { in: ['NEW', 'RECEIVED', 'ACCEPTED', 'PREPARING', 'READY'] },
                    },
                    include: {
                        items: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },
                serviceRequests: {
                    where: {
                        status: { in: ['PENDING', 'ACKNOWLEDGED'] },
                    },
                    include: {
                        table: true,
                        assignedStaff: true,
                    },
                    orderBy: { createdAt: 'desc' },
                },
            },
            orderBy: { tableNumber: 'asc' },
        });
        return tables.map((t) => ({
            id: t.id,
            tableNumber: t.tableNumber,
            name: t.name || `Table ${t.tableNumber}`,
            section: t.section,
            capacity: t.capacity,
            status: t.status,
            currentGuestCount: t.currentGuestCount,
            occupiedSince: t.occupiedSince ? t.occupiedSince.toISOString() : null,
            activeOrderId: t.activeOrderId,
            assignedWaiterId: t.assignedWaiterId,
            assignedWaiterName: t.assignedWaiter
                ? `${t.assignedWaiter.firstName} ${t.assignedWaiter.lastName}`
                : null,
            activeOrders: t.orders.map((o) => ({
                id: o.id,
                orderNumber: o.orderNumber,
                status: o.status === 'RECEIVED' ? 'NEW' : o.status,
                itemCount: o.items.reduce((sum, item) => sum + item.quantity, 0),
                total: o.total,
                createdAt: o.createdAt.toISOString(),
            })),
            pendingRequests: t.serviceRequests.map(WaiterService.formatRequest),
        }));
    }
    /**
     * Waiter marks kitchen order as served
     */
    static async serveOrder(orderId) {
        return kitchen_service_js_1.KitchenService.updateOrderStatus(orderId, 'SERVED');
    }
    /**
     * Quick Waiter Telemetry Stats
     */
    static async getWaiterStats(userId) {
        const staff = await prisma_js_1.default.staff.findUnique({
            where: { userId },
        });
        const [myAssignedTablesCount, totalOccupiedCount, pendingRequestsCount, readyOrders] = await Promise.all([
            staff
                ? prisma_js_1.default.restaurantTable.count({ where: { assignedWaiterId: staff.id } })
                : 0,
            prisma_js_1.default.restaurantTable.count({ where: { status: 'OCCUPIED' } }),
            prisma_js_1.default.serviceRequest.count({ where: { status: 'PENDING' } }),
            prisma_js_1.default.order.count({ where: { status: 'READY' } }),
        ]);
        return {
            myAssignedTablesCount,
            totalOccupiedCount,
            pendingRequestsCount,
            readyOrdersCount: readyOrders,
        };
    }
}
exports.WaiterService = WaiterService;
