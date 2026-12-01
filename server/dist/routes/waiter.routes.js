"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const waiter_controller_js_1 = require("../controllers/waiter.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// Protected floor staff routes
router.use(auth_middleware_js_1.authenticateJWT);
router.use((0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'WAITER', 'CASHIER'));
// Waiter Floor Overview & Assigned Tables
router.get('/tables', waiter_controller_js_1.WaiterController.getTablesOverview);
router.get('/stats', waiter_controller_js_1.WaiterController.getWaiterStats);
// Customer Assistance Requests Queue
router.get('/requests', waiter_controller_js_1.WaiterController.getRequests);
router.patch('/requests/:id', waiter_controller_js_1.WaiterController.updateRequestStatus);
// Mark order as served to table
router.patch('/orders/:id/serve', waiter_controller_js_1.WaiterController.serveOrder);
exports.default = router;
