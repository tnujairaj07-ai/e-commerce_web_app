import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  DollarSign,
  FolderTree,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchAdminDashboard } from '../../services/adminService';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../../utils/format';
import Loader from '../../components/common/Loader';

const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDashboard()
      .then(setData)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading store analytics..." />;
  if (!data) return null;

  const { metrics, lowStockProducts, recentOrders } = data;

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(metrics.totalRevenue),
      sub: 'Excludes cancelled orders',
      icon: DollarSign,
    },
    {
      label: 'Active Orders',
      value: metrics.totalOrders,
      sub: `${metrics.statusCounts?.Placed || 0} awaiting confirmation`,
      icon: ShoppingBag,
    },
    {
      label: 'Total Products',
      value: metrics.totalProducts,
      sub: `${metrics.outOfStockCount || 0} out of stock`,
      icon: Package,
    },
    {
      label: 'Customers & Categories',
      value: `${metrics.totalCustomers} / ${metrics.totalCategories}`,
      sub: 'Registered buyers / departments',
      icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live overview of store sales, inventory, and orders
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/products/new"
            className="rounded-full bg-[#14433C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D] transition"
          >
            + Add Product
          </Link>
          <Link
            to="/admin/orders"
            className="rounded-full border border-[#14433C]/40 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#14433C] hover:bg-[#E3EFEA] transition"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-[#DCE5E2] bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {label}
              </span>
              <div className="rounded-full bg-[#E3EFEA] p-2 text-[#14433C]">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-serif-display text-2xl font-bold text-[#1A2B28]">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      {/* Order Status Breakdown */}
      <div className="rounded-2xl border border-[#DCE5E2] bg-white p-5">
        <h2 className="font-serif-display text-lg font-semibold text-[#1A2B28]">
          Orders by Fulfilment Status
        </h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {Object.entries(metrics.statusCounts || {}).map(([status, count]) => (
            <Link
              key={status}
              to={`/admin/orders?status=${status}`}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition hover:opacity-80 ${
                ORDER_STATUS_STYLES[status] || 'bg-slate-100 text-slate-700'
              }`}
            >
              <span>{status}</span>
              <span className="rounded-full bg-white/90 px-2 py-0.5 text-[#1A2B28]">{count}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Low Stock Alerts */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif-display text-lg font-semibold text-[#1A2B28]">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Low Stock Alerts (&lt; 10 units)
            </h2>
            <Link to="/admin/products" className="text-xs font-semibold text-[#14433C] hover:underline">
              All products
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">All active products are well stocked.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E8EEEC]">
              {lowStockProducts.map((prod) => (
                <div key={prod._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={prod.thumbnail}
                      alt={prod.title}
                      className="h-10 w-10 rounded-xl bg-[#D9E8E4]/75 object-contain p-1"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#1A2B28]">{prod.title}</p>
                      <p className="text-xs text-slate-400">
                        {prod.categoryId?.name || 'Uncategorized'} · {prod.sku}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        prod.stock === 0
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {prod.stock} left
                    </span>
                    <Link
                      to={`/admin/products/${prod._id}/edit`}
                      className="text-xs font-semibold text-[#14433C] hover:underline"
                    >
                      Restock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Orders */}
        <section className="rounded-2xl border border-[#DCE5E2] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif-display text-lg font-semibold text-[#1A2B28]">
              <FolderTree className="h-4 w-4 text-[#14433C]" />
              Recent Customer Orders
            </h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-[#14433C] hover:underline">
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E8EEEC]">
              {recentOrders.map((order) => (
                <div key={order._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-semibold text-[#1A2B28]">{order.orderNumber}</p>
                    <p className="text-xs text-slate-500">
                      {order.userId?.name || 'Customer'} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        ORDER_STATUS_STYLES[order.orderStatus] || ''
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                    <span className="font-bold text-[#14433C]">
                      {formatCurrency(order.totals?.grandTotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
