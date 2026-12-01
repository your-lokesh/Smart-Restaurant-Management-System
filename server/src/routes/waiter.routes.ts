import { Router } from 'express';
import { WaiterController } from '../controllers/waiter.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';

const router = Router();

// Protected floor staff routes
router.use(authenticateJWT);
router.use(authorizeRoles('ADMIN', 'MANAGER', 'WAITER', 'CASHIER'));

// Waiter Floor Overview & Assigned Tables
router.get('/tables', WaiterController.getTablesOverview);
router.get('/stats', WaiterController.getWaiterStats);

// Customer Assistance Requests Queue
router.get('/requests', WaiterController.getRequests);
router.patch('/requests/:id', WaiterController.updateRequestStatus);

// Mark order as served to table
router.patch('/orders/:id/serve', WaiterController.serveOrder);

export default router;
