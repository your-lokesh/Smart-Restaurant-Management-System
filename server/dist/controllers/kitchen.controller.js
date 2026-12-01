"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KitchenController = void 0;
const kitchen_service_js_1 = require("../services/kitchen.service.js");
class KitchenController {
    /**
     * GET /api/v1/kitchen/orders
     */
    static async getKitchenOrders(req, res) {
        try {
            const { status } = req.query;
            const orders = await kitchen_service_js_1.KitchenService.getKitchenOrders(status);
            res.status(200).json({
                success: true,
                data: orders,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to retrieve kitchen orders.';
            res.status(500).json({
                success: false,
                message,
            });
        }
    }
    /**
     * PATCH /api/v1/kitchen/orders/:id/status
     */
    static async updateOrderStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            if (!status) {
                res.status(400).json({
                    success: false,
                    message: 'Status field is required (e.g. ACCEPTED, PREPARING, READY, SERVED).',
                });
                return;
            }
            const updated = await kitchen_service_js_1.KitchenService.updateOrderStatus(id, status);
            res.status(200).json({
                success: true,
                message: `Order #${updated.orderNumber} marked as ${updated.status}.`,
                data: updated,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to update order status.';
            res.status(400).json({
                success: false,
                message,
            });
        }
    }
    /**
     * GET /api/v1/kitchen/stats
     */
    static async getKitchenStats(req, res) {
        try {
            const stats = await kitchen_service_js_1.KitchenService.getKitchenStats();
            res.status(200).json({
                success: true,
                data: stats,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to calculate kitchen stats.';
            res.status(500).json({
                success: false,
                message,
            });
        }
    }
}
exports.KitchenController = KitchenController;
