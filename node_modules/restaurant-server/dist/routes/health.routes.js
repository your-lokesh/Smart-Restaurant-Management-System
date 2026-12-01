"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const health_controller_js_1 = require("../controllers/health.controller.js");
const router = (0, express_1.Router)();
// GET /api/health
router.get('/', health_controller_js_1.getHealthCheck);
exports.default = router;
