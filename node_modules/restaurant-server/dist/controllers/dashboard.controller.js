"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStats = void 0;
const dashboard_service_js_1 = require("../services/dashboard.service.js");
const getDashboardStats = async (_req, res, next) => {
    try {
        const stats = await dashboard_service_js_1.DashboardService.getDashboardStats();
        res.status(200).json({
            success: true,
            data: stats,
            timestamp: new Date().toISOString(),
        });
    }
    catch (err) {
        next(err);
    }
};
exports.getDashboardStats = getDashboardStats;
