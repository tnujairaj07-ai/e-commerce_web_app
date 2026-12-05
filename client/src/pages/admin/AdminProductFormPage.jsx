import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCategories, fetchProductById } from '../../services/productService';
import { createProduct, updateProduct } from '../../services/adminService';
import Loader from '../../components/common/Loader';

const EMPTY_FORM = {
  title: '',
  description: '',
  price: '',
  discountPercentage: '0',
  brand: '',
  sku: '',
  categoryId: '',
  stock: '10',
  thumbnail: '',
  imagesText: '',
  tagsText: '',
  warrantyInformation: '1 year warranty',
  shippingInformation: 'Ships in 2-4 business days',
  returnPolicy: '30 days return policy',
  status: 'active',
};

const AdminProductFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const cats = await fetchCategories();
        setCategories(cats);

        if (isEdit) {
          const { product } = await fetchProductById(id);
          setForm({
            title: product.title || '',
            description: product.description || '',
            price: String(product.price ?? ''),
            discountPercentage: String(product.discountPercentage ?? 0),
            brand: product.brand || '',
            sku: product.sku || '',
            categoryId: product.categoryId?._id || product.categoryId || '',
            stock: String(product.stock ?? 0),
            thumbnail: product.thumbnail || '',
            imagesText: (product.images || []).join('\n'),
            tagsText: (product.tags || []).join(', '),
            warrantyInformation: product.warrantyInformation || '',
            shippingInformation: product.shippingInformation || '',
            returnPolicy: product.returnPolicy || '',
            status: product.status || 'active',
          });
          setVariants(
            (product.variants || []).map((v) => ({
              name: v.name,
              optionsText: (v.options || []).join(', '),
            }))
          );
        } else if (cats.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: cats[0]._id }));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const addVariantRow = () => {
    setVariants((prev) => [...prev, { name: '', optionsText: '' }]);
  };

  const updateVariantRow = (idx, field, value) => {
    setVariants((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const removeVariantRow = (idx) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.description.trim() || !form.categoryId || !form.thumbnail.trim()) {
      setError('Title, description, category, and thumbnail URL are required.');
      return;
    }

    const parsedPrice = Number(form.price);
    const parsedStock = Number(form.stock);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Price must be a valid non-negative number.');
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setError('Stock must be a valid non-negative integer.');
      return;
    }

    const images = form.imagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const tags = form.tagsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const formattedVariants = variants
      .filter((v) => v.name.trim() && v.optionsText.trim())
      .map((v) => ({
        name: v.name.trim(),
        options: v.optionsText
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean),
      }));

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: parsedPrice,
      discountPercentage: Number(form.discountPercentage) || 0,
      brand: form.brand.trim() || 'Generic',
      sku: form.sku.trim() || undefined,
      categoryId: form.categoryId,
      stock: parsedStock,
      thumbnail: form.thumbnail.trim(),
      images: images.length > 0 ? images : [form.thumbnail.trim()],
      variants: formattedVariants,
      tags,
      warrantyInformation: form.warrantyInformation.trim(),
      shippingInformation: form.shippingInformation.trim(),
      returnPolicy: form.returnPolicy.trim(),
      status: form.status,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateProduct(id, payload);
        toast.success('Product updated successfully');
      } else {
        await createProduct(payload);
        toast.success('Product created successfully');
      }
      navigate('/admin/products');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading product form..." />;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          {isEdit ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Product Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g., Wireless Noise Cancelling Headphones"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Description *</label>
            <textarea
              rows={3}
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Category *</label>
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Brand</label>
            <input
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="e.g., Sony"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Price ($) *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              name="price"
              value={form.price}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Discount (%)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="99"
              name="discountPercentage"
              value={form.discountPercentage}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Stock Quantity *</label>
            <input
              type="number"
              min="0"
              name="stock"
              value={form.stock}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">SKU (optional)</label>
            <input
              name="sku"
              value={form.sku}
              onChange={handleChange}
              placeholder="Auto-generated if left blank"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value="active">Active (Visible in Store)</option>
              <option value="inactive">Inactive (Hidden)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Tags (comma separated)</label>
            <input
              name="tagsText"
              value={form.tagsText}
              onChange={handleChange}
              placeholder="audio, wireless, headphones"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">Thumbnail Image URL *</label>
            <div className="flex items-center gap-3">
              <input
                name="thumbnail"
                value={form.thumbnail}
                onChange={handleChange}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {form.thumbnail && (
                <img
                  src={form.thumbnail}
                  alt="Preview"
                  className="h-12 w-12 rounded-xl border border-slate-200 bg-slate-50 object-contain p-1"
                />
              )}
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Gallery Image URLs (one per line or comma separated)
            </label>
            <textarea
              rows={2}
              name="imagesText"
              value={form.imagesText}
              onChange={handleChange}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Variants Builder */}
        <div className="border-t border-slate-100 pt-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Product Variants (Optional)</h2>
              <p className="text-xs text-slate-500">e.g. Size: S, M, L or Color: Black, Silver</p>
            </div>
            <button
              type="button"
              onClick={addVariantRow}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add Variant
            </button>
          </div>

          {variants.length > 0 && (
            <div className="mt-3 space-y-2">
              {variants.map((row, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <input
                    placeholder="Name (e.g. Size)"
                    value={row.name}
                    onChange={(e) => updateVariantRow(idx, 'name', e.target.value)}
                    className="w-40 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  <input
                    placeholder="Options comma-separated (e.g. S, M, L)"
                    value={row.optionsText}
                    onChange={(e) => updateVariantRow(idx, 'optionsText', e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => removeVariantRow(idx)}
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            to="/admin/products"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductFormPage;
