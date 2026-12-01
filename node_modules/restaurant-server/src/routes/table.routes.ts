import { Router } from 'express';
import {
  getTablesController,
  getTableByIdController,
  createTableController,
  updateTableController,
  deleteTableController,
  updateStatusController,
  assignWaiterController,
  updatePositionsController,
  getTableStatsController,
} from '../controllers/table.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';

const router = Router();

// Table stats
router.get('/stats', authenticateJWT, getTableStatsController);

// Update layout positions
router.patch('/layout/positions', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER'), updatePositionsController);

// List tables
router.get('/', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER', 'WAITER', 'CASHIER'), getTablesController);

// Single table details
router.get('/:id', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER', 'WAITER', 'CASHIER'), getTableByIdController);

// Create table (ADMIN, MANAGER)
router.post('/', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER'), createTableController);

// Update table (ADMIN, MANAGER, WAITER)
router.put('/:id', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER', 'WAITER'), updateTableController);

// Delete table (ADMIN, MANAGER) - guard prevents deletion if active order exists
router.delete('/:id', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER'), deleteTableController);

// Quick status change (ADMIN, MANAGER, WAITER)
router.patch('/:id/status', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER', 'WAITER'), updateStatusController);

// Quick waiter assignment (ADMIN, MANAGER)
router.patch('/:id/assign-waiter', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER'), assignWaiterController);

export default router;
