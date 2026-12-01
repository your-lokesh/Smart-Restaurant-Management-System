import { Router } from 'express';
import { BillingController } from '../controllers/billing.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';

const router = Router();

// All billing endpoints require authentication and authorized cashier/manager/admin/waiter roles
router.use(authenticateJWT);
router.use(authorizeRoles('ADMIN', 'MANAGER', 'CASHIER', 'WAITER'));

// Generate bill from order
router.post('/generate', BillingController.generateBill);

// Query billable orders eligible for checkout
router.get('/billable-orders', BillingController.getBillableOrders);

// Shift billing telemetry stats
router.get('/stats', BillingController.getBillingStats);

// Billing history & payment search
router.get('/history', BillingController.getBillingHistory);

// Specific invoice retrieval & QR generation
router.get('/invoices/:id', BillingController.getBillById);
router.get('/invoices/:id/upi-qr', BillingController.getSimulatedUPIQr);
router.post('/invoices/:id/split', BillingController.splitBill);

// Order-to-bill lookup
router.get('/orders/:orderId/bill', BillingController.getBillByOrderId);

// Process payment (Cash or Simulated UPI)
router.post('/pay', BillingController.processPayment);

export default router;
