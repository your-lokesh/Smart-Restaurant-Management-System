import { Request, Response } from 'express';
import { HealthCheckResponse } from '../types/index.js';

const startTime = Date.now();

export const getHealthCheck = (_req: Request, res: Response): void => {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const memoryUsage = process.memoryUsage();

  const healthData: HealthCheckResponse = {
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
