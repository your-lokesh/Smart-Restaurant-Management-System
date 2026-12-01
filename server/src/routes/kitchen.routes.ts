import { Router } from 'express';
import { KitchenController } from '../controllers/kitchen.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';

const router = Router();

// All kitchen routes require authentication
router.use(authenticateJWT);

// Telemetry & active tickets
router.get(
  '/orders',
  authorizeRoles('ADMIN', 'MANAGER', 'KITCHEN', 'WAITER'),
  KitchenController.getKitchenOrders
);

router.get(
  '/stats',
  authorizeRoles('ADMIN', 'MANAGER', 'KITCHEN', 'WAITER'),
  KitchenController.getKitchenStats
);

// Status transition progression (NEW -> ACCEPTED -> PREPARING -> READY -> SERVED)
router.patch(
  '/orders/:id/status',
  authorizeRoles('ADMIN', 'MANAGER', 'KITCHEN', 'WAITER'),
  KitchenController.updateOrderStatus
);

export default router;
