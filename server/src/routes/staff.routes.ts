import { Router } from 'express';
import { getStaffList } from '../controllers/staff.controller.js';
import { authenticateJWT, authorizeRoles } from '../middleware/auth.middleware.js';

const router = Router();

// Staff management is restricted to ADMIN and MANAGER
router.get('/', authenticateJWT, authorizeRoles('ADMIN', 'MANAGER'), getStaffList);

export default router;
