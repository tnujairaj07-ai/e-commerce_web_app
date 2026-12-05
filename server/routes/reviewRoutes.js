import express from 'express';
import {
  createProductReview,
  deleteReview,
  getProductReviews,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

export const productReviewRouter = express.Router({ mergeParams: true });
productReviewRouter.get('/', getProductReviews);
productReviewRouter.post('/', protect, createProductReview);

const reviewRouter = express.Router();
reviewRouter.delete('/:id', protect, deleteReview);

export default reviewRouter;
