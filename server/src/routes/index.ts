import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import staffRoutes from './staff.routes.js';
import settingsRoutes from './settings.routes.js';
import tableRoutes from './table.routes.js';
import menuRoutes from './menu.routes.js';
import customerRoutes from './customer.routes.js';
import kitchenRoutes from './kitchen.routes.js';
import waiterRoutes from './waiter.routes.js';
import billingRoutes from './billing.routes.js';
import analyticsRoutes from './analytics.routes.js';

const router = Router();

// Public health check
router.use('/health', healthRoutes);

// Authentication & Users
router.use('/auth', authRoutes);

// Operational endpoints
router.use('/v1/dashboard', dashboardRoutes);
router.use('/v1/staff', staffRoutes);
router.use('/v1/settings', settingsRoutes);
router.use('/v1/tables', tableRoutes);
router.use('/v1/menu', menuRoutes);
router.use('/v1/customer', customerRoutes);
router.use('/v1/kitchen', kitchenRoutes);
router.use('/v1/waiter', waiterRoutes);
router.use('/v1/billing', billingRoutes);
router.use('/v1/analytics', analyticsRoutes);

export default router;
