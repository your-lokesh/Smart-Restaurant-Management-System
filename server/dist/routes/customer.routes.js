"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const customer_controller_js_1 = require("../controllers/customer.controller.js");
const feedback_controller_js_1 = require("../controllers/feedback.controller.js");
const router = (0, express_1.Router)();
// Public customer routes (accessed via QR codes at dining tables)
router.get('/menu/:tableId', customer_controller_js_1.CustomerController.getCustomerMenu);
router.get('/qr/:tableId', customer_controller_js_1.CustomerController.getTableQR);
router.post('/order', customer_controller_js_1.CustomerController.placeOrder);
router.get('/order/:orderId', customer_controller_js_1.CustomerController.getOrderDetails);
router.post('/assistance', customer_controller_js_1.CustomerController.requestAssistance);
router.get('/assistance/:tableId', customer_controller_js_1.CustomerController.getTableAssistance);
// Customer Dining Feedback & Reviews
router.post('/feedback', feedback_controller_js_1.FeedbackController.submitFeedback);
router.get('/feedback/stats', feedback_controller_js_1.FeedbackController.getFeedbackStats);
exports.default = router;
