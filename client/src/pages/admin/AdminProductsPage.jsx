import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { deleteProduct, fetchAdminProducts } from '../../services/adminService';
import useDebounce from '../../hooks/useDebounce';
import { formatCurrency } from '../../utils/format';
import Loader from '../../components/common/Loader';
import Pagination from '../../components/common/Pagination';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await fetchAdminProducts({
        search: debouncedSearch,
        status: statusFilter,
        page,
        limit: 12,
      });
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, statusFilter, page]);

  const handleDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      await deleteProduct(productToDelete._id);
      toast.success('Product deleted');
      setProductToDelete(null);
      await loadProducts();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">
            Product Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-500">{pagination.total || 0} total product(s)</p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#14433C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D] transition"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#C8DDD7] bg-[#E3EFEA] p-4">
        <div className="relative flex-1 min-w-52">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, brand, or SKU..."
            className="w-full rounded-xl border border-[#B8D1CA] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#14433C]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#B8D1CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#14433C]"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <Loader text="Loading inventory..." />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Try clearing your search or create a new product."
          actionLabel="Add Product"
          actionTo="/admin/products/new"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#DCE5E2] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#DCE5E2] bg-[#E3EFEA]/70 text-xs font-bold uppercase tracking-wider text-[#14433C]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEEC]">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-[#F7F4EE]/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={prod.thumbnail}
                          alt={prod.title}
                          className="h-11 w-11 shrink-0 rounded-xl bg-[#D9E8E4]/75 object-contain p-1"
                        />
                        <div className="min-w-0">
                          <p className="max-w-60 truncate font-semibold text-[#1A2B28]">
                            {prod.title}
                          </p>
                          <p className="text-xs text-slate-400">
                            {prod.brand} · {prod.sku}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {prod.categoryId?.name || 'Uncategorized'}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#1A2B28]">
                      {formatCurrency(prod.price)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          prod.stock === 0
                            ? 'bg-rose-100 text-rose-700'
                            : prod.stock < 10
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#D9E8E4] text-[#14433C]'
                        }`}
                      >
                        {prod.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          prod.status === 'active'
                            ? 'bg-[#D9E8E4] text-[#14433C]'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {prod.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/admin/products/${prod._id}/edit`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-[#E3EFEA] hover:text-[#14433C]"
                          title="Edit product"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setProductToDelete(prod)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete product"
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
        </div>
      )}

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />

      <ConfirmModal
        isOpen={Boolean(productToDelete)}
        title="Delete Product"
        message={`Delete "${productToDelete?.title}"? This will also remove it from active carts and wishlists.`}
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
};

export default AdminProductsPage;
