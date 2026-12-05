import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1, reviewCount: -1 },
  discount: { discountPercentage: -1 },
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * GET /api/products
 * Lists active products with search, category/brand/price/stock filters, sorting, and pagination.
 */
export const getProducts = async (req, res) => {
  const {
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    inStock,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const query = { status: 'active' };

  if (search?.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    query.$or = [
      { title: regex },
      { description: regex },
      { brand: regex },
      { tags: regex },
    ];
  }

  if (category?.trim()) {
    if (mongoose.Types.ObjectId.isValid(category)) {
      query.categoryId = category;
    } else {
      const catDoc = await Category.findOne({ slug: category.trim().toLowerCase() });
      if (!catDoc) {
        return sendSuccess(res, 200, 'Products fetched', {
          products: [],
          brands: [],
          pagination: { page: 1, limit: Number(limit) || 12, total: 0, totalPages: 0 },
        });
      }
      query.categoryId = catDoc._id;
    }
  }

  if (brand?.trim()) {
    query.brand = new RegExp(`^${escapeRegex(brand.trim())}$`, 'i');
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      const parsedMin = Number(minPrice);
      if (!Number.isNaN(parsedMin)) query.price.$gte = parsedMin;
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const parsedMax = Number(maxPrice);
      if (!Number.isNaN(parsedMax)) query.price.$lte = parsedMax;
    }
    if (Object.keys(query.price).length === 0) delete query.price;
  }

  if (inStock === 'true') {
    query.stock = { $gt: 0 };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
  const sortStage = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

  const [products, total, brands] = await Promise.all([
    Product.find(query)
      .populate('categoryId', 'name slug')
      .sort(sortStage)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(query),
    Product.distinct('brand', { status: 'active', brand: { $ne: '' } }),
  ]);

  return sendSuccess(res, 200, 'Products fetched', {
    products,
    brands: brands.filter(Boolean).sort(),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  });
};

/**
 * GET /api/products/:id
 * Returns full product details with category info and customer reviews.
 */
export const getProductById = async (req, res) => {
  assertValidObjectId(req.params.id, 'product ID');

  const product = await Product.findById(req.params.id)
    .populate('categoryId', 'name slug')
    .lean();

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const reviews = await Review.find({ productId: product._id })
    .populate('userId', 'name avatar')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, 200, 'Product details fetched', { product, reviews });
};

/**
 * POST /api/products
 * Admin: Creates a new product in the catalog.
 */
export const createProduct = async (req, res) => {
  const {
    title,
    description,
    price,
    discountPercentage = 0,
    brand = 'Generic',
    sku,
    categoryId,
    stock = 0,
    thumbnail,
    images = [],
    variants = [],
    tags = [],
    warrantyInformation,
    shippingInformation,
    returnPolicy,
    minimumOrderQuantity,
    status = 'active',
  } = req.body;

  if (!title?.trim() || !description?.trim() || price === undefined || !categoryId || !thumbnail?.trim()) {
    throw new AppError('Title, description, price, category, and thumbnail URL are required.', 400);
  }

  assertValidObjectId(categoryId, 'category ID');
  const categoryExists = await Category.exists({ _id: categoryId });
  if (!categoryExists) {
    throw new AppError('Selected category does not exist.', 400);
  }

  const parsedPrice = Number(price);
  const parsedStock = Number(stock);
  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    throw new AppError('Price must be a valid non-negative number.', 400);
  }
  if (Number.isNaN(parsedStock) || parsedStock < 0) {
    throw new AppError('Stock must be a valid non-negative number.', 400);
  }

  const finalSku = sku?.trim()
    ? sku.trim().toUpperCase()
    : `SKU-${Date.now().toString(36).toUpperCase()}`;

  const cleanImages = Array.isArray(images) && images.length > 0 ? images : [thumbnail.trim()];

  const product = await Product.create({
    title: title.trim(),
    description: description.trim(),
    price: parsedPrice,
    discountPercentage: Number(discountPercentage) || 0,
    brand: brand.trim() || 'Generic',
    sku: finalSku,
    categoryId,
    stock: parsedStock,
    thumbnail: thumbnail.trim(),
    images: cleanImages,
    variants,
    tags,
    warrantyInformation,
    shippingInformation,
    returnPolicy,
    minimumOrderQuantity: Number(minimumOrderQuantity) || 1,
    status,
  });

  const populated = await product.populate('categoryId', 'name slug');
  return sendSuccess(res, 201, 'Product created successfully', { product: populated });
};

/**
 * PUT /api/products/:id
 * Admin: Updates an existing product.
 */
export const updateProduct = async (req, res) => {
  assertValidObjectId(req.params.id, 'product ID');
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  if (req.body.categoryId) {
    assertValidObjectId(req.body.categoryId, 'category ID');
    const categoryExists = await Category.exists({ _id: req.body.categoryId });
    if (!categoryExists) {
      throw new AppError('Selected category does not exist.', 400);
    }
  }

  const updatableFields = [
    'title',
    'description',
    'price',
    'discountPercentage',
    'brand',
    'sku',
    'categoryId',
    'stock',
    'thumbnail',
    'images',
    'variants',
    'tags',
    'warrantyInformation',
    'shippingInformation',
    'returnPolicy',
    'minimumOrderQuantity',
    'status',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  await product.save();
  const populated = await product.populate('categoryId', 'name slug');
  return sendSuccess(res, 200, 'Product updated successfully', { product: populated });
};

/**
 * DELETE /api/products/:id
 * Admin: Deletes a product and cleans up cart/wishlist/review references.
 */
export const deleteProduct = async (req, res) => {
  assertValidObjectId(req.params.id, 'product ID');
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  await Promise.all([
    Cart.updateMany({}, { $pull: { items: { productId: product._id } } }),
    Wishlist.updateMany({}, { $pull: { productIds: product._id } }),
    Review.deleteMany({ productId: product._id }),
    product.deleteOne(),
  ]);

  return sendSuccess(res, 200, 'Product deleted successfully');
};
