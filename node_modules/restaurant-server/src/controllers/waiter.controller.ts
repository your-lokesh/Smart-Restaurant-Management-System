import { Request, Response } from 'express';
import { WaiterService } from '../services/waiter.service.js';

export class WaiterController {
  /**
   * GET /api/v1/waiter/tables
   */
  static async getTablesOverview(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;
      const assignedOnly = req.query.assignedOnly === 'true';
      const tables = await WaiterService.getTablesOverview(userId, assignedOnly);
      res.status(200).json({
        success: true,
        data: tables,
      });
    } catch (err: unknown) {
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
  static async getRequests(req: Request, res: Response): Promise<void> {
    try {
      const { status, tableId } = req.query;
      const requests = await WaiterService.getRequests(status as string, tableId as string);
      res.status(200).json({
        success: true,
        data: requests,
      });
    } catch (err: unknown) {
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
  static async updateRequestStatus(req: Request, res: Response): Promise<void> {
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

      const updated = await WaiterService.updateRequestStatus(id, status, staffId);
      res.status(200).json({
        success: true,
        message: `Service request marked as ${updated.status}.`,
        data: updated,
      });
    } catch (err: unknown) {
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
  static async serveOrder(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const served = await WaiterService.serveOrder(id);
      res.status(200).json({
        success: true,
        message: `Order #${served.orderNumber} successfully marked as SERVED to Table #${served.tableNumber}.`,
        data: served,
      });
    } catch (err: unknown) {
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
  static async getWaiterStats(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;
      const stats = await WaiterService.getWaiterStats(userId);
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to calculate waiter stats.';
      res.status(500).json({
        success: false,
        message,
      });
    }
  }
}
