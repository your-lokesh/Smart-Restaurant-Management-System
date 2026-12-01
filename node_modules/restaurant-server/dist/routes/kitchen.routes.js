"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const kitchen_controller_js_1 = require("../controllers/kitchen.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// All kitchen routes require authentication
router.use(auth_middleware_js_1.authenticateJWT);
// Telemetry & active tickets
router.get('/orders', (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'KITCHEN', 'WAITER'), kitchen_controller_js_1.KitchenController.getKitchenOrders);
router.get('/stats', (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'KITCHEN', 'WAITER'), kitchen_controller_js_1.KitchenController.getKitchenStats);
// Status transition progression (NEW -> ACCEPTED -> PREPARING -> READY -> SERVED)
router.patch('/orders/:id/status', (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'KITCHEN', 'WAITER'), kitchen_controller_js_1.KitchenController.updateOrderStatus);
exports.default = router;
