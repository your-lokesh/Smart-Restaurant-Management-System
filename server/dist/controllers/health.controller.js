"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHealthCheck = void 0;
const startTime = Date.now();
const getHealthCheck = (_req, res) => {
    const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
    const memoryUsage = process.memoryUsage();
    const healthData = {
        status: 'ok',
        service: 'Smart Restaurant Management API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: uptimeSeconds,
        environment: process.env.NODE_ENV || 'development',
        system: {
            nodeVersion: process.version,
            platform: process.platform,
            memoryUsageMB: Math.round((memoryUsage.heapUsed / 1024 / 1024) * 100) / 100,
        },
        features: {
            dashboardMetrics: true,
            orderStream: true,
            tableManagement: true,
        },
    };
    res.status(200).json(healthData);
};
exports.getHealthCheck = getHealthCheck;
