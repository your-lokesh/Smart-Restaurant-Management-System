"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const settings_controller_js_1 = require("../controllers/settings.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
// Read settings allowed for authenticated staff; update allowed ONLY for ADMIN
router.get('/', auth_middleware_js_1.authenticateJWT, settings_controller_js_1.getSettings);
router.put('/', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN'), settings_controller_js_1.updateSettings);
exports.default = router;
