import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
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
      <div className="rounded-3xl border-2 border-[#C8DDD7] bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D9E8E4] text-[#14433C]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="font-serif-display mt-4 text-3xl font-semibold text-[#1A2B28]">
            Order Confirmed!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Thank you for shopping with ShopSphere. Your order has been recorded.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#E3EFEA] p-4 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Order Number</p>
            <p className="font-semibold text-[#1A2B28]">{order.orderNumber}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Date</p>
            <p className="font-semibold text-[#1A2B28]">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Payment</p>
            <p className="font-semibold text-[#1A2B28]">
              {order.paymentMethod} ({order.paymentStatus})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Total</p>
            <p className="font-bold text-[#14433C]">{formatCurrency(order.totals?.grandTotal)}</p>
          </div>
        </div>

        {order.transactionId && (
          <p className="mt-3 text-center text-xs text-slate-500">
            Transaction Reference:{' '}
            <span className="font-mono font-semibold text-[#14433C]">{order.transactionId}</span>
          </p>
        )}

        <div className="mt-6 border-t border-[#DCE5E2] pt-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Items Ordered
          </h2>
          <div className="mt-3 divide-y divide-[#E8EEEC]">
            {order.itemsSnapshot.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-2.5 text-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-12 w-12 rounded-xl bg-[#D9E8E4]/75 object-contain p-1.5"
                  />
                  <div>
                    <p className="font-medium text-[#1A2B28]">{item.title}</p>
                    <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-semibold text-[#1A2B28]">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to={`/orders/${order._id}`}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#14433C] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D] transition"
          >
            <Package className="h-4 w-4" />
            Track Order
          </Link>
          <Link
            to="/products"
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#14433C]/40 py-3 text-xs font-bold uppercase tracking-wider text-[#14433C] hover:bg-[#E3EFEA] transition"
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
