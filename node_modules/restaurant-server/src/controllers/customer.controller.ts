import { Request, Response } from 'express';
import { CustomerService } from '../services/customer.service.js';
import { WaiterService } from '../services/waiter.service.js';

export class CustomerController {
  /**
   * GET /api/v1/customer/menu/:tableId
   */
  static async getCustomerMenu(req: Request, res: Response): Promise<void> {
    try {
      const { tableId } = req.params;
      const data = await CustomerService.getCustomerMenu(tableId);
      res.status(200).json({
        success: true,
        data,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch customer menu.';
      res.status(404).json({
        success: false,
        message,
      });
    }
  }

  /**
   * GET /api/v1/customer/qr/:tableId
   */
  static async getTableQR(req: Request, res: Response): Promise<void> {
    try {
      const { tableId } = req.params;
      const baseUrl = (req.query.baseUrl as string) || undefined;
      const data = await CustomerService.generateTableQR(tableId, baseUrl);
      res.status(200).json({
        success: true,
        data,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate QR code.';
      res.status(404).json({
        success: false,
        message,
      });
    }
  }

  /**
   * POST /api/v1/customer/order
   */
  static async placeOrder(req: Request, res: Response): Promise<void> {
    try {
      const order = await CustomerService.placeOrder(req.body);
      res.status(201).json({
        success: true,
        message: `Order #${order.orderNumber} successfully sent to the kitchen!`,
        data: order,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to place customer order.';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * GET /api/v1/customer/order/:orderId
   */
  static async getOrderDetails(req: Request, res: Response): Promise<void> {
    try {
      const { orderId } = req.params;
      const order = await CustomerService.getOrderDetails(orderId);
      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Order not found.';
      res.status(404).json({
        success: false,
        message,
      });
    }
  }

  /**
   * POST /api/v1/customer/assistance
   */
  static async requestAssistance(req: Request, res: Response): Promise<void> {
    try {
      const { tableId, requestType, notes } = req.body;
      if (!tableId || !requestType) {
        res.status(400).json({
          success: false,
          message: 'Table ID and request type (e.g. CALL_WAITER, WATER, BILL, GENERAL) are required.',
        });
        return;
      }

      const request = await WaiterService.createCustomerRequest(tableId, requestType, notes);
      res.status(201).json({
        success: true,
        message: 'Floor attendant has been notified and is on the way!',
        data: request,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to request assistance.';
      res.status(400).json({
        success: false,
        message,
      });
    }
  }

  /**
   * GET /api/v1/customer/assistance/:tableId
   */
  static async getTableAssistance(req: Request, res: Response): Promise<void> {
    try {
      const { tableId } = req.params;
      const requests = await WaiterService.getRequests('ACTIVE', tableId);
      res.status(200).json({
        success: true,
        data: requests,
      });
    } catch (err: unknown) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch table assistance requests.',
      });
    }
  }
}
