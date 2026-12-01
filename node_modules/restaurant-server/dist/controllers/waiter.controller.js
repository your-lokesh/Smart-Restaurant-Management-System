"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WaiterController = void 0;
const waiter_service_js_1 = require("../services/waiter.service.js");
class WaiterController {
    /**
     * GET /api/v1/waiter/tables
     */
    static async getTablesOverview(req, res) {
        try {
            const userId = req.user?.userId;
            const assignedOnly = req.query.assignedOnly === 'true';
            const tables = await waiter_service_js_1.WaiterService.getTablesOverview(userId, assignedOnly);
            res.status(200).json({
                success: true,
                data: tables,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to retrieve waiter floor tables.';
            res.status(500).json({
                success: false,
                message,
            });
        }
    }
    /**
     * GET /api/v1/waiter/requests
     */
    static async getRequests(req, res) {
        try {
            const { status, tableId } = req.query;
            const requests = await waiter_service_js_1.WaiterService.getRequests(status, tableId);
            res.status(200).json({
                success: true,
                data: requests,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to retrieve assistance requests.';
            res.status(500).json({
                success: false,
                message,
            });
        }
    }
    /**
     * PATCH /api/v1/waiter/requests/:id
     */
    static async updateRequestStatus(req, res) {
        try {
            const { id } = req.params;
            const { status, staffId } = req.body;
            if (!status) {
                res.status(400).json({
                    success: false,
                    message: 'Status (e.g. ACKNOWLEDGED, RESOLVED, CANCELLED) is required.',
                });
                return;
            }
            const updated = await waiter_service_js_1.WaiterService.updateRequestStatus(id, status, staffId);
            res.status(200).json({
                success: true,
                message: `Service request marked as ${updated.status}.`,
                data: updated,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to update assistance request.';
            res.status(400).json({
                success: false,
                message,
            });
        }
    }
    /**
     * PATCH /api/v1/waiter/orders/:id/serve
     */
    static async serveOrder(req, res) {
        try {
            const { id } = req.params;
            const served = await waiter_service_js_1.WaiterService.serveOrder(id);
            res.status(200).json({
                success: true,
                message: `Order #${served.orderNumber} successfully marked as SERVED to Table #${served.tableNumber}.`,
                data: served,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to serve order.';
            res.status(400).json({
                success: false,
                message,
            });
        }
    }
    /**
     * GET /api/v1/waiter/stats
     */
    static async getWaiterStats(req, res) {
        try {
            const userId = req.user?.userId;
            const stats = await waiter_service_js_1.WaiterService.getWaiterStats(userId);
            res.status(200).json({
                success: true,
                data: stats,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to calculate waiter stats.';
            res.status(500).json({
                success: false,
                message,
            });
        }
    }
}
exports.WaiterController = WaiterController;
