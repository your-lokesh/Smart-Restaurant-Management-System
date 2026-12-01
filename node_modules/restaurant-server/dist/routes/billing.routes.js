"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const billing_controller_js_1 = require("../controllers/billing.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// All billing endpoints require authentication and authorized cashier/manager/admin/waiter roles
router.use(auth_middleware_js_1.authenticateJWT);
router.use((0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'CASHIER', 'WAITER'));
// Generate bill from order
router.post('/generate', billing_controller_js_1.BillingController.generateBill);
// Query billable orders eligible for checkout
router.get('/billable-orders', billing_controller_js_1.BillingController.getBillableOrders);
// Shift billing telemetry stats
router.get('/stats', billing_controller_js_1.BillingController.getBillingStats);
// Billing history & payment search
router.get('/history', billing_controller_js_1.BillingController.getBillingHistory);
// Specific invoice retrieval & QR generation
router.get('/invoices/:id', billing_controller_js_1.BillingController.getBillById);
router.get('/invoices/:id/upi-qr', billing_controller_js_1.BillingController.getSimulatedUPIQr);
router.post('/invoices/:id/split', billing_controller_js_1.BillingController.splitBill);
// Order-to-bill lookup
router.get('/orders/:orderId/bill', billing_controller_js_1.BillingController.getBillByOrderId);
// Process payment (Cash or Simulated UPI)
router.post('/pay', billing_controller_js_1.BillingController.processPayment);
exports.default = router;
