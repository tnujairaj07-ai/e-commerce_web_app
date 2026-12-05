import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchOrderById } from '../../services/orderService';
import { formatCurrency, formatDate } from '../../utils/format';
import Loader from '../../components/common/Loader';

const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderById(orderId)
      .then(setOrder)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <Loader text="Loading order confirmation..." />;

  if (!order) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700">
        Order not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-4">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Order Confirmed!</h1>
          <p className="mt-1 text-sm text-slate-500">
            Thank you for shopping with ShopSphere. Your order has been recorded.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-400">Order Number</p>
            <p className="font-semibold text-slate-900">{order.orderNumber}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Date</p>
            <p className="font-semibold text-slate-900">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Payment</p>
            <p className="font-semibold text-slate-900">
              {order.paymentMethod} ({order.paymentStatus})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Total</p>
            <p className="font-bold text-indigo-600">{formatCurrency(order.totals?.grandTotal)}</p>
          </div>
        </div>

        {order.transactionId && (
          <p className="mt-3 text-center text-xs text-slate-500">
            Transaction Reference: <span className="font-mono font-medium">{order.transactionId}</span>
          </p>
        )}

        <div className="mt-6 border-t border-slate-200 pt-5">
          <h2 className="text-sm font-semibold text-slate-900">Items Ordered</h2>
          <div className="mt-3 divide-y divide-slate-100">
            {order.itemsSnapshot.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-2.5 text-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-11 w-11 rounded-lg bg-slate-100 object-contain p-1"
                  />
                  <div>
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to={`/orders/${order._id}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Package className="h-4 w-4" />
            Track Order
          </Link>
          <Link
            to="/products"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
