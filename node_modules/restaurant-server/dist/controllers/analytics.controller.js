"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsController = void 0;
const analytics_service_js_1 = require("../services/analytics.service.js");
class AnalyticsController {
    /**
     * GET /api/v1/analytics/overview
     */
    static async getOverview(req, res) {
        try {
            const { range, startDate, endDate } = req.query;
            const data = await analytics_service_js_1.AnalyticsService.getAnalyticsOverview({
                range: range,
                startDate: startDate,
                endDate: endDate,
            });
            res.status(200).json({
                success: true,
                data,
            });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to compute analytics.';
            res.status(500).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/analytics/export/sales
     */
    static async exportSalesCsv(req, res) {
        try {
            const { range, startDate, endDate } = req.query;
            const csv = await analytics_service_js_1.AnalyticsService.exportSalesReportCsv({
                range: range,
                startDate: startDate,
                endDate: endDate,
            });
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=Sales_Report_${Date.now()}.csv`);
            res.status(200).send(csv);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to export sales CSV.';
            res.status(500).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/analytics/export/dishes
     */
    static async exportDishesCsv(req, res) {
        try {
            const { range, startDate, endDate } = req.query;
            const csv = await analytics_service_js_1.AnalyticsService.exportDishPerformanceCsv({
                range: range,
                startDate: startDate,
                endDate: endDate,
            });
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=Dish_Performance_${Date.now()}.csv`);
            res.status(200).send(csv);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to export dish performance CSV.';
            res.status(500).json({ success: false, message });
        }
    }
    /**
     * GET /api/v1/analytics/export/feedback
     */
    static async exportFeedbackCsv(req, res) {
        try {
            const { range, startDate, endDate } = req.query;
            const csv = await analytics_service_js_1.AnalyticsService.exportFeedbackCsv({
                range: range,
                startDate: startDate,
                endDate: endDate,
            });
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=Customer_Feedback_${Date.now()}.csv`);
            res.status(200).send(csv);
        }
        catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to export feedback CSV.';
            res.status(500).json({ success: false, message });
        }
    }
}
exports.AnalyticsController = AnalyticsController;
