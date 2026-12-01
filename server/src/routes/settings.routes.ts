import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';

const router = Router();

// Read settings allowed for authenticated staff; update allowed ONLY for ADMIN
router.get('/', authenticateJWT, getSettings);
router.put('/', authenticateJWT, authorizeRoles('ADMIN'), updateSettings);

export default router;
