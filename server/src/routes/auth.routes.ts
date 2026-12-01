import { Router } from 'express';
import {
  loginController,
  logoutController,
  meController,
  getDemoAccountsController,
} from '../controllers/auth.controller.js';
import { authenticateJWT } from '../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.post('/login', loginController);
router.post('/logout', logoutController);
router.get('/demo-accounts', getDemoAccountsController);

// Protected routes
router.get('/me', authenticateJWT, meController);

export default router;
