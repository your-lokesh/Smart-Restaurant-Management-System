import { Router } from 'express';
import {
  getMenuItemsController,
  getCategoriesController,
  getMenuStatsController,
  getMenuItemByIdController,
  createMenuItemController,
  updateMenuItemController,
  deleteMenuItemController,
  toggleAvailabilityController,
  createCategoryController,
  uploadImageController,
} from '../controllers/menu.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';
import { uploadMenuImage } from '../middleware/upload.middleware.js';

const router = Router();

// Stats & Categories
router.get('/stats', authenticateJWT, getMenuStatsController);
router.get('/categories', authenticateJWT, getCategoriesController);
router.post('/categories', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER'), createCategoryController);

// Image Upload
router.post(
  '/upload',
  authenticateJWT,
  authorizeRoles('ADMIN', 'MANAGER', 'KITCHEN'),
  uploadMenuImage.single('image'),
  uploadImageController
);

// Menu Items CRUD
router.get('/items', authenticateJWT, getMenuItemsController);
router.get('/items/:id', authenticateJWT, getMenuItemByIdController);
router.post('/items', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER', 'KITCHEN'), createMenuItemController);
router.put('/items/:id', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER', 'KITCHEN'), updateMenuItemController);
router.delete('/items/:id', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER'), deleteMenuItemController);

// Quick Availability toggle (In stock vs 86-ed)
router.patch(
  '/items/:id/availability',
  authenticateJWT,
  authorizeRoles('ADMIN', 'MANAGER', 'KITCHEN'),
  toggleAvailabilityController
);

export default router;
