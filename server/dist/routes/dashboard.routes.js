"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_js_1 = require("../controllers/dashboard.controller.js");
const router = (0, express_1.Router)();
// GET /api/v1/dashboard/stats
router.get('/stats', dashboard_controller_js_1.getDashboardStats);
exports.default = router;
