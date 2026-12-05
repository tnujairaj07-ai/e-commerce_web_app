import express from 'express';
import {
  cancelMyOrder,
  createOrder,
  getMyOrders,
  getOrderById,
  processMockPayment,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);
router.post('/:id/pay', processMockPayment);
router.patch('/:id/cancel', cancelMyOrder);

export default router;
