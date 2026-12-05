import Category from '../models/Category.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { assertValidObjectId, sendSuccess } from '../utils/apiHelpers.js';

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * GET /api/categories
 * Lists all categories along with active product counts.
 */
export const getCategories = async (req, res) => {
  const [categories, productCounts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Product.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: '$categoryId', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(productCounts.map((item) => [item._id.toString(), item.count]));
  const enriched = categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(cat._id.toString()) || 0,
  }));

  return sendSuccess(res, 200, 'Categories fetched', { categories: enriched });
};

/**
 * POST /api/categories
 * Admin: Creates a new product category.
 */
export const createCategory = async (req, res) => {
  const { name, slug, description, image } = req.body;
  if (!name?.trim()) {
    throw new AppError('Category name is required.', 400);
  }

  const finalSlug = slug?.trim() ? toSlug(slug) : toSlug(name);
  if (!finalSlug) {
    throw new AppError('A valid category slug is required.', 400);
  }

  const category = await Category.create({
    name: name.trim(),
    slug: finalSlug,
    description: description?.trim() || '',
    image: image?.trim() || '',
  });

  return sendSuccess(res, 201, 'Category created successfully', { category });
};

/**
 * PUT /api/categories/:id
 * Admin: Updates an existing category.
 */
export const updateCategory = async (req, res) => {
  assertValidObjectId(req.params.id, 'category ID');
  const { name, slug, description, image } = req.body;

  const existing = await Category.findById(req.params.id);
  if (!existing) {
    throw new AppError('Category not found.', 404);
  }

  if (name !== undefined) {
    if (!name.trim()) throw new AppError('Category name cannot be empty.', 400);
    existing.name = name.trim();
  }
  if (slug !== undefined) {
    const cleanSlug = toSlug(slug);
    if (!cleanSlug) throw new AppError('Category slug cannot be empty.', 400);
    existing.slug = cleanSlug;
  } else if (name !== undefined && !slug) {
    existing.slug = toSlug(name);
  }
  if (description !== undefined) existing.description = description.trim();
  if (image !== undefined) existing.image = image.trim();

  await existing.save();
  return sendSuccess(res, 200, 'Category updated successfully', { category: existing });
};

/**
 * DELETE /api/categories/:id
 * Admin: Deletes a category only if no products are assigned to it.
 */
export const deleteCategory = async (req, res) => {
  assertValidObjectId(req.params.id, 'category ID');
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const linkedProducts = await Product.countDocuments({ categoryId: category._id });
  if (linkedProducts > 0) {
    throw new AppError(
      `Cannot delete category with ${linkedProducts} assigned product(s). Reassign or remove those products first.`,
      400
    );
  }

  await category.deleteOne();
  return sendSuccess(res, 200, 'Category deleted successfully');
};
