import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMyOrders } from '../../services/orderService';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../../utils/format';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchMyOrders({ page, limit: 8 })
      .then((data) => {
        setOrders(data.orders);
        setPagination(data.pagination);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <Loader text="Loading your orders..." />;

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders placed yet"
        description="Once you place an order, you can track its fulfilment progress here."
        actionLabel="Browse Catalogue"
        actionTo="/products"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">My Orders</h1>
        <p className="mt-1 text-sm text-slate-500">Track current shipments and view past purchases</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="rounded-2xl border border-[#DCE5E2] bg-white p-5 shadow-xs transition hover:border-[#14433C]/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EEEC] pb-4">
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <span className="text-xs text-slate-400">Order #</span>
                  <p className="font-bold text-[#1A2B28]">{order.orderNumber}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Placed on</span>
                  <p className="font-medium text-slate-700">{formatDate(order.createdAt)}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400">Total</span>
                  <p className="font-bold text-[#14433C]">{formatCurrency(order.totals?.grandTotal)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    ORDER_STATUS_STYLES[order.orderStatus] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {order.orderStatus}
                </span>
                <span className="rounded-full bg-[#E3EFEA] px-2.5 py-1 text-xs font-semibold text-[#14433C]">
                  {order.paymentStatus}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {order.itemsSnapshot.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-12 w-12 rounded-xl bg-[#D9E8E4]/75 object-contain p-1.5"
                    />
                    <div className="text-xs">
                      <p className="max-w-40 truncate font-medium text-[#1A2B28]">{item.title}</p>
                      <p className="text-slate-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
                {order.itemsSnapshot.length > 3 && (
                  <span className="text-xs font-semibold text-[#14433C]">
                    +{order.itemsSnapshot.length - 3} more
                  </span>
                )}
              </div>

              <Link
                to={`/orders/${order._id}`}
                className="inline-flex items-center gap-1 rounded-full border border-[#14433C]/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#14433C] hover:bg-[#14433C] hover:text-white transition"
              >
                View & Track
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />
    </div>
  );
};

export default MyOrdersPage;
