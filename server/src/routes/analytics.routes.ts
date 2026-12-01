import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';

const router = Router();

// Analytics & Reports are protected for executive roles (ADMIN, MANAGER)
router.use(authenticateJWT);
router.use(authorizeRoles('ADMIN', 'MANAGER'));

// Overview telemetry and Recharts data
router.get('/overview', AnalyticsController.getOverview);

// CSV Export endpoints
router.get('/export/sales', AnalyticsController.exportSalesCsv);
router.get('/export/dishes', AnalyticsController.exportDishesCsv);
router.get('/export/feedback', AnalyticsController.exportFeedbackCsv);

export default router;
