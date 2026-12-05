import Review from '../models/Review.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';

const recalculateProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { productId } },
    {
      $group: {
        _id: '$productId',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Number(stats[0].avgRating.toFixed(2)),
      reviewCount: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, { rating: 0, reviewCount: 0 });
  }
};

/**
 * GET /api/products/:productId/reviews
 * Returns all reviews for a given product.
 */
export const getProductReviews = async (req, res) => {
  assertValidObjectId(req.params.productId, 'product ID');
  const reviews = await Review.find({ productId: req.params.productId })
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, 200, 'Reviews fetched', { reviews });
};

/**
 * POST /api/products/:productId/reviews
 * Submits a customer review (one per user per product) and updates product rating.
 */
export const createProductReview = async (req, res) => {
  assertValidObjectId(req.params.productId, 'product ID');
  const { rating, comment } = req.body;

  const parsedRating = Number(rating);
  if (Number.isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
    throw new AppError('Rating must be between 1 and 5.', 400);
  }
  if (!comment?.trim()) {
    throw new AppError('Review comment is required.', 400);
  }

  const product = await Product.findById(req.params.productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const review = await Review.create({
    userId: req.user._id,
    productId: product._id,
    rating: parsedRating,
    comment: comment.trim(),
  });

  await recalculateProductRating(product._id);
  const populated = await review.populate('userId', 'name avatar');

  return sendSuccess(res, 201, 'Review submitted successfully', { review: populated });
};

/**
 * DELETE /api/reviews/:id
 * Deletes a review (owner or admin) and updates product rating.
 */
export const deleteReview = async (req, res) => {
  assertValidObjectId(req.params.id, 'review ID');
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new AppError('Review not found.', 404);
  }

  if (req.user.role !== 'admin' && review.userId.toString() !== req.user._id.toString()) {
    throw new AppError('Not authorized to delete this review.', 403);
  }

  const productId = review.productId;
  await review.deleteOne();
  await recalculateProductRating(productId);

  return sendSuccess(res, 200, 'Review deleted successfully');
};
