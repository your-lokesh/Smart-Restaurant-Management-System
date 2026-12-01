"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const table_controller_js_1 = require("../controllers/table.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// Table stats
router.get('/stats', auth_middleware_js_1.authenticateJWT, table_controller_js_1.getTableStatsController);
// Update layout positions
router.patch('/layout/positions', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'), table_controller_js_1.updatePositionsController);
// List tables
router.get('/', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'WAITER', 'CASHIER'), table_controller_js_1.getTablesController);
// Single table details
router.get('/:id', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'WAITER', 'CASHIER'), table_controller_js_1.getTableByIdController);
// Create table (ADMIN, MANAGER)
router.post('/', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'), table_controller_js_1.createTableController);
// Update table (ADMIN, MANAGER, WAITER)
router.put('/:id', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'WAITER'), table_controller_js_1.updateTableController);
// Delete table (ADMIN, MANAGER) - guard prevents deletion if active order exists
router.delete('/:id', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'), table_controller_js_1.deleteTableController);
// Quick status change (ADMIN, MANAGER, WAITER)
router.patch('/:id/status', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'WAITER'), table_controller_js_1.updateStatusController);
// Quick waiter assignment (ADMIN, MANAGER)
router.patch('/:id/assign-waiter', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'), table_controller_js_1.assignWaiterController);
exports.default = router;
