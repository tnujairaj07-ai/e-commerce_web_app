import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';
import { restoreOrderStock } from './orderController.js';

const ALLOWED_ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

/**
 * GET /api/admin/dashboard
 * Returns store KPIs, low-stock alerts, order status breakdown, and recent orders.
 */
export const getAdminDashboard = async (req, res) => {
  const [
    revenueStats,
    statusBreakdown,
    totalProducts,
    outOfStockCount,
    totalCategories,
    totalCustomers,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totals.grandTotal' },
          totalOrders: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Product.countDocuments(),
    Product.countDocuments({ stock: 0 }),
    Category.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.find({ stock: { $lt: 10 }, status: 'active' })
      .populate('categoryId', 'name')
      .sort({ stock: 1 })
      .limit(8)
      .select('title sku stock price thumbnail categoryId')
      .lean(),
    Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const statusCounts = ALLOWED_ORDER_STATUSES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
  for (const entry of statusBreakdown) {
    statusCounts[entry._id] = entry.count;
  }

  return sendSuccess(res, 200, 'Dashboard metrics fetched', {
    metrics: {
      totalRevenue: Number((revenueStats[0]?.totalRevenue || 0).toFixed(2)),
      totalOrders: revenueStats[0]?.totalOrders || 0,
      totalProducts,
      outOfStockCount,
      totalCategories,
      totalCustomers,
      statusCounts,
    },
    lowStockProducts,
    recentOrders,
  });
};

/**
 * GET /api/admin/products
 * Lists all products (including inactive & out-of-stock) for admin management.
 */
export const getAdminProducts = async (req, res) => {
  const { search, status, page = 1, limit = 15 } = req.query;
  const query = {};

  if (search?.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { sku: regex }, { brand: regex }];
  }
  if (status && ['active', 'inactive'].includes(status)) {
    query.status = status;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('categoryId', 'name slug')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(query),
  ]);

  return sendSuccess(res, 200, 'Admin products fetched', {
    products,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
};

/**
 * GET /api/admin/orders
 * Lists all customer orders with status and orderNumber search filters.
 */
export const getAdminOrders = async (req, res) => {
  const { status, search, page = 1, limit = 15 } = req.query;
  const query = {};

  if (status && ALLOWED_ORDER_STATUSES.includes(status)) {
    query.orderStatus = status;
  }
  if (search?.trim()) {
    query.orderNumber = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

  const [orders, total] = await Promise.all([
    Order.find(query)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(query),
  ]);

  return sendSuccess(res, 200, 'Admin orders fetched', {
    orders,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  });
};

/**
 * PATCH /api/admin/orders/:id/status
 * Admin: Updates order fulfilment status and restores stock if cancelled.
 */
export const updateOrderStatus = async (req, res) => {
  assertValidObjectId(req.params.id, 'order ID');
  const { orderStatus, note } = req.body;

  if (!ALLOWED_ORDER_STATUSES.includes(orderStatus)) {
    throw new AppError(
      `Invalid status. Must be one of: ${ALLOWED_ORDER_STATUSES.join(', ')}.`,
      400
    );
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  if (order.orderStatus === 'Cancelled') {
    throw new AppError('A cancelled order cannot be updated further.', 400);
  }
  if (order.orderStatus === orderStatus) {
    throw new AppError(`Order is already marked as ${orderStatus}.`, 400);
  }

  if (orderStatus === 'Cancelled') {
    await restoreOrderStock(order);
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
    }
  } else if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'Paid';
  }

  order.orderStatus = orderStatus;
  order.statusHistory.push({
    status: orderStatus,
    note: note?.trim() || `Status updated to ${orderStatus} by Admin`,
  });

  await order.save();
  const populated = await order.populate('userId', 'name email');

  return sendSuccess(res, 200, 'Order status updated', { order: populated });
};

/**
 * GET /api/admin/users
 * Admin: Lists registered accounts without exposing password hashes.
 */
export const getAdminUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  return sendSuccess(res, 200, 'Users fetched', { users });
};
