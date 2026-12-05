import { useEffect, useState } from 'react';
import { Edit2, FolderPlus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCategories } from '../../services/productService';
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from '../../services/adminService';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';

const EMPTY_FORM = { name: '', slug: '', description: '', image: '' };

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const list = await fetchCategories();
      setCategories(list);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      description: cat.description || '',
      image: cat.image || '',
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Category name is required.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateCategory(editingId, form);
        toast.success('Category updated');
      } else {
        await createCategory(form);
        toast.success('Category created');
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteCategory(categoryToDelete._id);
      toast.success('Category deleted');
      setCategoryToDelete(null);
      await loadCategories();
    } catch (err) {
      toast.error(err.message);
      setCategoryToDelete(null);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DCE5E2] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#14433C]';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">Categories</h1>
        <p className="mt-1 text-sm text-slate-500">Organize store departments and navigation slugs</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="h-fit space-y-4 rounded-2xl border border-[#C8DDD7] bg-[#E3EFEA] p-5"
        >
          <h2 className="flex items-center gap-2 font-serif-display text-lg font-semibold text-[#14433C]">
            <FolderPlus className="h-4 w-4" />
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Smart Watches"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Slug <span className="text-slate-500">(optional)</span>
            </label>
            <input
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              placeholder="auto-generated if empty"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Image URL</label>
            <input
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div className="flex gap-2 pt-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex-1 rounded-full border border-[#14433C]/40 bg-white py-2 text-xs font-bold uppercase tracking-wider text-[#14433C]"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-full bg-[#14433C] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D] disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingId ? 'Update' : 'Create Category'}
            </button>
          </div>
        </form>

        {/* Category List */}
        <div className="lg:col-span-2">
          {loading ? (
            <Loader text="Loading categories..." />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#DCE5E2] bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DCE5E2] bg-[#E3EFEA]/70 text-xs font-bold uppercase tracking-wider text-[#14433C]">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3">Products</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EEEC]">
                  {categories.map((cat) => (
                    <tr key={cat._id} className="hover:bg-[#F7F4EE]/60">
                      <td className="px-4 py-3 font-semibold text-[#1A2B28]">{cat.name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{cat.slug}</td>
                      <td className="px-4 py-3 text-slate-600">{cat.productCount || 0}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(cat)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-[#E3EFEA] hover:text-[#14433C]"
                            title="Edit"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCategoryToDelete(cat)}
                            className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(categoryToDelete)}
        title="Delete Category"
        message={`Delete "${categoryToDelete?.name}"? Categories with assigned products cannot be deleted until products are reassigned.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setCategoryToDelete(null)}
      />
    </div>
  );
};

export default AdminCategoriesPage;
