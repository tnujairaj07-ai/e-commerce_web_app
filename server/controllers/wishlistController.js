import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';

const getHydratedWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ userId }).populate({
    path: 'productIds',
    select: 'title price discountPercentage thumbnail stock status brand rating',
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ userId, productIds: [] });
  }

  const validProducts = wishlist.productIds.filter((p) => p !== null);
  if (validProducts.length !== wishlist.productIds.length) {
    wishlist.productIds = validProducts.map((p) => p._id);
    await wishlist.save();
  }

  return wishlist;
};

/**
 * GET /api/wishlist
 * Fetches the authenticated user's saved wishlist products.
 */
export const getWishlist = async (req, res) => {
  const wishlist = await getHydratedWishlist(req.user._id);
  return sendSuccess(res, 200, 'Wishlist fetched', { products: wishlist.productIds });
};

/**
 * POST /api/wishlist/toggle
 * Adds or removes a product from the authenticated user's wishlist.
 */
export const toggleWishlist = async (req, res) => {
  const { productId } = req.body;
  assertValidObjectId(productId, 'product ID');

  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  let wishlist = await Wishlist.findOne({ userId: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ userId: req.user._id, productIds: [] });
  }

  const index = wishlist.productIds.findIndex((id) => id.toString() === productId);
  let added = false;

  if (index > -1) {
    wishlist.productIds.splice(index, 1);
  } else {
    wishlist.productIds.push(product._id);
    added = true;
  }

  await wishlist.save();
  const hydrated = await getHydratedWishlist(req.user._id);

  return sendSuccess(res, 200, added ? 'Added to wishlist' : 'Removed from wishlist', {
    added,
    products: hydrated.productIds,
  });
};
