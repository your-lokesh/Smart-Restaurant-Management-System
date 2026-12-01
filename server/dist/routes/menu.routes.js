"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const menu_controller_js_1 = require("../controllers/menu.controller.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const upload_middleware_js_1 = require("../middleware/upload.middleware.js");
const router = (0, express_1.Router)();
// Stats & Categories
router.get('/stats', auth_middleware_js_1.authenticateJWT, menu_controller_js_1.getMenuStatsController);
router.get('/categories', auth_middleware_js_1.authenticateJWT, menu_controller_js_1.getCategoriesController);
router.post('/categories', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'), menu_controller_js_1.createCategoryController);
// Image Upload
router.post('/upload', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'KITCHEN'), upload_middleware_js_1.uploadMenuImage.single('image'), menu_controller_js_1.uploadImageController);
// Menu Items CRUD
router.get('/items', auth_middleware_js_1.authenticateJWT, menu_controller_js_1.getMenuItemsController);
router.get('/items/:id', auth_middleware_js_1.authenticateJWT, menu_controller_js_1.getMenuItemByIdController);
router.post('/items', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'KITCHEN'), menu_controller_js_1.createMenuItemController);
router.put('/items/:id', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'KITCHEN'), menu_controller_js_1.updateMenuItemController);
router.delete('/items/:id', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER'), menu_controller_js_1.deleteMenuItemController);
// Quick Availability toggle (In stock vs 86-ed)
router.patch('/items/:id/availability', auth_middleware_js_1.authenticateJWT, (0, auth_middleware_js_1.authorizeRoles)('ADMIN', 'MANAGER', 'KITCHEN'), menu_controller_js_1.toggleAvailabilityController);
exports.default = router;
