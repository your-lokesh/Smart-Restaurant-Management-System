import { Request, Response } from 'express';
import { KitchenService } from '../services/kitchen.service.js';

export class KitchenController {
  /**
   * GET /api/v1/kitchen/orders
   */
  static async getKitchenOrders(req: Request, res: Response): Promise<void> {
    try {
      const { status } = req.query;
      const orders = await KitchenService.getKitchenOrders(status as string);
      res.status(200).json({
        success: true,
        data: orders,
      });
    } catch (err: unknown) {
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
  static async updateOrderStatus(req: Request, res: Response): Promise<void> {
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

      const updated = await KitchenService.updateOrderStatus(id, status);
      res.status(200).json({
        success: true,
        message: `Order #${updated.orderNumber} marked as ${updated.status}.`,
        data: updated,
      });
    } catch (err: unknown) {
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
  static async getKitchenStats(req: Request, res: Response): Promise<void> {
    try {
      const stats = await KitchenService.getKitchenStats();
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to calculate kitchen stats.';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }
}
