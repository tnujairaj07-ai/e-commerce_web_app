import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Address from '../models/Address.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { assertOwnershipOrAdmin, assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_FEE = 5;
const TAX_RATE = 0.08;

const generateOrderNumber = () => {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${datePart}-${randomPart}`;
};

export const restoreOrderStock = async (order) => {
  await Promise.all(
    order.itemsSnapshot.map((item) =>
      Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
    )
  );
};

/**
 * POST /api/orders
 * Validates cart & stock, atomically decrements inventory, creates an order, and clears cart.
 */
export const createOrder = async (req, res) => {
  const { addressId, paymentMethod = 'MOCK_CARD' } = req.body;
  assertValidObjectId(addressId, 'address ID');

  if (!['MOCK_CARD', 'MOCK_UPI', 'COD'].includes(paymentMethod)) {
    throw new AppError('Invalid payment method selected.', 400);
  }

  const address = await Address.findById(addressId);
  assertOwnershipOrAdmin(address, req.user, 'Address');

  const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty.', 400);
  }

  // Validate product availability and stock before decrementing
  const itemsSnapshot = [];
  let subtotal = 0;

  for (const cartItem of cart.items) {
    const product = cartItem.productId;
    if (!product || product.status !== 'active') {
      throw new AppError('One or more items in your cart are no longer available.', 400);
    }
    if (product.stock < cartItem.quantity) {
      throw new AppError(
        `Insufficient stock for "${product.title}". Available: ${product.stock}.`,
        400
      );
    }

    subtotal += product.price * cartItem.quantity;
    itemsSnapshot.push({
      productId: product._id,
      title: product.title,
      thumbnail: product.thumbnail,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      quantity: cartItem.quantity,
      selectedVariant: cartItem.selectedVariant || '',
    });
  }

  // Atomically decrement stock with rollback guard on contention
  const decremented = [];
  try {
    for (const item of itemsSnapshot) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity }, status: 'active' },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new AppError(
          `"${item.title}" does not have enough stock remaining.`,
          409
        );
      }
      decremented.push(item);
    }
  } catch (err) {
    await Promise.all(
      decremented.map((item) =>
        Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
      )
    );
    throw err;
  }

  subtotal = Number(subtotal.toFixed(2));
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const tax = Number((subtotal * TAX_RATE).toFixed(2));
  const grandTotal = Number((subtotal + shipping + tax).toFixed(2));

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    userId: req.user._id,
    addressSnapshot: {
      fullName: address.fullName,
      phone: address.phone,
      street: address.street,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    },
    itemsSnapshot,
    totals: { subtotal, shipping, tax, grandTotal },
    paymentMethod,
    paymentStatus: 'Pending',
    orderStatus: 'Placed',
    statusHistory: [{ status: 'Placed', note: 'Order created and awaiting payment' }],
  });

  cart.items = [];
  await cart.save();

  return sendSuccess(res, 201, 'Order placed successfully', { order });
};

/**
 * POST /api/orders/:id/pay
 * Simulates payment completion or failure for a placed order (no real card data stored).
 */
export const processMockPayment = async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');
  const { outcome = 'success', paymentMethod } = req.body;

  const order = await Order.findById(req.params.id);
  assertOwnershipOrAdmin(order, req.user, 'Order');

  if (order.orderStatus === 'Cancelled') {
    throw new AppError('Cannot pay for a cancelled order.', 400);
  }
  if (order.paymentStatus === 'Paid') {
    throw new AppError('This order has already been paid.', 400);
  }

  if (paymentMethod && ['MOCK_CARD', 'MOCK_UPI', 'COD'].includes(paymentMethod)) {
    order.paymentMethod = paymentMethod;
  }

  const refSuffix = Date.now().toString().slice(-6);

  if (order.paymentMethod === 'COD') {
    order.paymentStatus = 'Pending';
    order.transactionId = `COD-REF-${refSuffix}`;
    order.orderStatus = 'Confirmed';
    order.statusHistory.push({
      status: 'Confirmed',
      note: 'Cash on Delivery confirmed',
    });
  } else if (outcome === 'fail') {
    order.paymentStatus = 'Failed';
    order.transactionId = `MOCK-FAIL-${refSuffix}`;
  } else {
    order.paymentStatus = 'Paid';
    order.transactionId = `MOCK-TXN-${refSuffix}`;
    order.orderStatus = 'Confirmed';
    order.statusHistory.push({
      status: 'Confirmed',
      note: `Mock ${order.paymentMethod} payment succeeded`,
    });
  }

  await order.save();
  return sendSuccess(
    res,
    200,
    order.paymentStatus === 'Failed' ? 'Mock payment failed' : 'Payment processed successfully',
    { order }
  );
};

/**
 * GET /api/orders/my
 * Returns paginated orders for the logged-in customer.
 */
export const getMyOrders = async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 10));

  const [orders, total] = await Promise.all([
    Order.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments({ userId: req.user._id }),
  ]);

  return sendSuccess(res, 200, 'Orders fetched', {
    orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

/**
 * GET /api/orders/:id
 * Returns full order details for the owner or an admin.
 */
export const getOrderById = async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');
  const order = await Order.findById(req.params.id).populate('userId', 'name email phone');
  assertOwnershipOrAdmin(order, req.user, 'Order');

  return sendSuccess(res, 200, 'Order fetched', { order });
};

/**
 * PATCH /api/orders/:id/cancel
 * Allows order owner to cancel an order before shipment and restores product stock.
 */
export const cancelMyOrder = async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');
  const order = await Order.findById(req.params.id);
  assertOwnershipOrAdmin(order, req.user, 'Order');

  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) {
    throw new AppError(
      `Cannot cancel an order that is already ${order.orderStatus}.`,
      400
    );
  }

  await restoreOrderStock(order);
  order.orderStatus = 'Cancelled';
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.statusHistory.push({
    status: 'Cancelled',
    note: req.body?.reason?.trim() || 'Cancelled by customer',
  });

  await order.save();
  return sendSuccess(res, 200, 'Order cancelled successfully', { order });
};
