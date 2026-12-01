"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analytics_controller_js_1 = require("../controllers/analytics.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// Analytics & Reports are protected for executive roles (ADMIN, MANAGER)
router.use(auth_middleware_js_1.authenticateJWT);
router.use((0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'));
// Overview telemetry and Recharts data
router.get('/overview', analytics_controller_js_1.AnalyticsController.getOverview);
// CSV Export endpoints
router.get('/export/sales', analytics_controller_js_1.AnalyticsController.exportSalesCsv);
router.get('/export/dishes', analytics_controller_js_1.AnalyticsController.exportDishesCsv);
router.get('/export/feedback', analytics_controller_js_1.AnalyticsController.exportFeedbackCsv);
exports.default = router;
