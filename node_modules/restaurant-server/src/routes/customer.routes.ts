import { Router } from 'express';
import { CustomerController } from '../controllers/customer.controller.js';
import { FeedbackController } from '../controllers/feedback.controller.js';

const router = Router();

// Public customer routes (accessed via QR codes at dining tables)
router.get('/menu/:tableId', CustomerController.getCustomerMenu);
router.get('/qr/:tableId', CustomerController.getTableQR);
router.post('/order', CustomerController.placeOrder);
router.get('/order/:orderId', CustomerController.getOrderDetails);
router.post('/assistance', CustomerController.requestAssistance);
router.get('/assistance/:tableId', CustomerController.getTableAssistance);

// Customer Dining Feedback & Reviews
router.post('/feedback', FeedbackController.submitFeedback);
router.get('/feedback/stats', FeedbackController.getFeedbackStats);

export default router;
