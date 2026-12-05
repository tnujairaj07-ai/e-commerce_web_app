import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_FEE = 5;
const TAX_RATE = 0.08;

const computeTotals = (items) => {
  let subtotal = 0;
  let itemCount = 0;

  for (const item of items) {
    const unitPrice = item.productId?.price || 0;
    subtotal += unitPrice * item.quantity;
    itemCount += item.quantity;
  }

  subtotal = Number(subtotal.toFixed(2));
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const grandTotal = Number((subtotal + shipping + tax).toFixed(2));

  return { subtotal, shipping, tax, grandTotal, itemCount };
};

const getHydratedCart = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate({
    path: 'items.productId',
    select: 'title price discountPercentage thumbnail stock status brand',
  });

  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }

  // Drop orphaned references if an admin deleted a product
  const validItems = cart.items.filter((item) => item.productId !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  return {
    _id: cart._id,
    items: cart.items,
    totals: computeTotals(cart.items),
  };
};

/**
 * GET /api/cart
 * Returns the authenticated user's persisted cart and calculated totals.
 */
export const getCart = async (req, res) => {
  const cart = await getHydratedCart(req.user._id);
  return sendSuccess(res, 200, 'Cart fetched', { cart });
};

/**
 * POST /api/cart/items
 * Adds a product to the cart or increments its quantity after checking stock.
 */
export const addToCart = async (req, res) => {
  const { productId, quantity = 1, selectedVariant = '' } = req.body;
  assertValidObjectId(productId, 'product ID');

  const qty = parseInt(quantity, 10);
  if (Number.isNaN(qty) || qty < 1) {
    throw new AppError('Quantity must be at least 1.', 400);
  }

  const product = await Product.findById(productId);
  if (!product || product.status !== 'active') {
    throw new AppError('Product is unavailable.', 404);
  }
  if (product.stock < 1) {
    throw new AppError('This product is currently out of stock.', 400);
  }

  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    cart = new Cart({ userId: req.user._id, items: [] });
  }

  const normalizedVariant = String(selectedVariant || '').trim();
  const existingItem = cart.items.find(
    (item) =>
      item.productId.toString() === productId &&
      item.selectedVariant === normalizedVariant
  );

  const nextQty = existingItem ? existingItem.quantity + qty : qty;
  if (nextQty > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
  }

  if (existingItem) {
    existingItem.quantity = nextQty;
  } else {
    cart.items.push({
      productId: product._id,
      selectedVariant: normalizedVariant,
      quantity: qty,
    });
  }

  await cart.save();
  const hydrated = await getHydratedCart(req.user._id);
  return sendSuccess(res, 200, 'Item added to cart', { cart: hydrated });
};

/**
 * PATCH /api/cart/items/:itemId
 * Updates the quantity of a specific cart line item.
 */
export const updateCartItem = async (req, res) => {
  assertValidObjectId(req.params.itemId, 'cart item ID');
  const qty = parseInt(req.body.quantity, 10);
  if (Number.isNaN(qty) || qty < 1) {
    throw new AppError('Quantity must be at least 1.', 400);
  }

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    throw new AppError('Cart item not found.', 404);
  }

  const product = await Product.findById(item.productId);
  if (!product || product.status !== 'active') {
    throw new AppError('This product is no longer available.', 400);
  }
  if (qty > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
  }

  item.quantity = qty;
  await cart.save();

  const hydrated = await getHydratedCart(req.user._id);
  return sendSuccess(res, 200, 'Cart updated', { cart: hydrated });
};

/**
 * DELETE /api/cart/items/:itemId
 * Removes a single line item from the cart.
 */
export const removeCartItem = async (req, res) => {
  assertValidObjectId(req.params.itemId, 'cart item ID');
  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    throw new AppError('Cart item not found.', 404);
  }

  item.deleteOne();
  await cart.save();

  const hydrated = await getHydratedCart(req.user._id);
  return sendSuccess(res, 200, 'Item removed from cart', { cart: hydrated });
};

/**
 * DELETE /api/cart
 * Clears all items from the user's cart.
 */
export const clearCart = async (req, res) => {
  await Cart.findOneAndUpdate(
    { userId: req.user._id },
    { $set: { items: [] } },
    { upsert: true }
  );
  const hydrated = await getHydratedCart(req.user._id);
  return sendSuccess(res, 200, 'Cart cleared', { cart: hydrated });
};
