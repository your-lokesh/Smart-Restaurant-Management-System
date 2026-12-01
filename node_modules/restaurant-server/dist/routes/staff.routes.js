"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const staff_controller_js_1 = require("../controllers/staff.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// Staff management is restricted to ADMIN and MANAGER
router.get('/', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'), staff_controller_js_1.getStaffList);
exports.default = router;
