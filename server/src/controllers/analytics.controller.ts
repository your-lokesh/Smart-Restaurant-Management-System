import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service.js';

export class AnalyticsController {
  /**
   * GET /api/v1/analytics/overview
   */
  static async getOverview(req: Request, res: Response): Promise<void> {
    try {
      const { range, startDate, endDate } = req.query;
      const data = await AnalyticsService.getAnalyticsOverview({
        range: range as any,
        startDate: startDate as string,
        endDate: endDate as string,
      });

      res.status(200).json({
        success: true,
        data,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to compute analytics.';
      res.status(500).json({ success: false, message });
    }
  }

  /**
   * GET /api/v1/analytics/export/sales
   */
  static async exportSalesCsv(req: Request, res: Response): Promise<void> {
    try {
      const { range, startDate, endDate } = req.query;
      const csv = await AnalyticsService.exportSalesReportCsv({
        range: range as any,
        startDate: startDate as string,
        endDate: endDate as string,
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=Sales_Report_${Date.now()}.csv`);
      res.status(200).send(csv);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to export sales CSV.';
      res.status(500).json({ success: false, message });
    }
  }

  /**
   * GET /api/v1/analytics/export/dishes
   */
  static async exportDishesCsv(req: Request, res: Response): Promise<void> {
    try {
      const { range, startDate, endDate } = req.query;
      const csv = await AnalyticsService.exportDishPerformanceCsv({
        range: range as any,
        startDate: startDate as string,
        endDate: endDate as string,
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=Dish_Performance_${Date.now()}.csv`);
      res.status(200).send(csv);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to export dish performance CSV.';
      res.status(500).json({ success: false, message });
    }
  }

  /**
   * GET /api/v1/analytics/export/feedback
   */
  static async exportFeedbackCsv(req: Request, res: Response): Promise<void> {
    try {
      const { range, startDate, endDate } = req.query;
      const csv = await AnalyticsService.exportFeedbackCsv({
        range: range as any,
        startDate: startDate as string,
        endDate: endDate as string,
      });

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=Customer_Feedback_${Date.now()}.csv`);
      res.status(200).send(csv);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to export feedback CSV.';
      res.status(500).json({ success: false, message });
    }
  }
}
