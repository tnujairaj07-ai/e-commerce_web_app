import express from 'express';
import {
  getAdminDashboard,
  getAdminOrders,
  getAdminProducts,
  getAdminUsers,
  updateOrderStatus,
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/dashboard', getAdminDashboard);
router.get('/products', getAdminProducts);
router.get('/orders', getAdminOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/users', getAdminUsers);

export default router;
