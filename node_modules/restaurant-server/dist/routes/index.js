"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const health_routes_js_1 = __importDefault(require("./health.routes.js"));
const auth_routes_js_1 = __importDefault(require("./auth.routes.js"));
const dashboard_routes_js_1 = __importDefault(require("./dashboard.routes.js"));
const staff_routes_js_1 = __importDefault(require("./staff.routes.js"));
const settings_routes_js_1 = __importDefault(require("./settings.routes.js"));
const table_routes_js_1 = __importDefault(require("./table.routes.js"));
const menu_routes_js_1 = __importDefault(require("./menu.routes.js"));
const customer_routes_js_1 = __importDefault(require("./customer.routes.js"));
const kitchen_routes_js_1 = __importDefault(require("./kitchen.routes.js"));
const waiter_routes_js_1 = __importDefault(require("./waiter.routes.js"));
const billing_routes_js_1 = __importDefault(require("./billing.routes.js"));
const analytics_routes_js_1 = __importDefault(require("./analytics.routes.js"));
const router = (0, express_1.Router)();
// Public health check
router.use('/health', health_routes_js_1.default);
// Authentication & Users
router.use('/auth', auth_routes_js_1.default);
// Operational endpoints
router.use('/v1/dashboard', dashboard_routes_js_1.default);
router.use('/v1/staff', staff_routes_js_1.default);
router.use('/v1/settings', settings_routes_js_1.default);
router.use('/v1/tables', table_routes_js_1.default);
router.use('/v1/menu', menu_routes_js_1.default);
router.use('/v1/customer', customer_routes_js_1.default);
router.use('/v1/kitchen', kitchen_routes_js_1.default);
router.use('/v1/waiter', waiter_routes_js_1.default);
router.use('/v1/billing', billing_routes_js_1.default);
router.use('/v1/analytics', analytics_routes_js_1.default);
exports.default = router;
