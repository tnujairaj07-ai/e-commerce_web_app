import express from 'express';
import { changePassword, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.patch('/profile', updateProfile);
router.patch('/change-password', changePassword);

export default router;
