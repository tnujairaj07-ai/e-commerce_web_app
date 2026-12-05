import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CreditCard, MapPin, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { cancelOrder, fetchOrderById } from '../../services/orderService';
import { formatCurrency, formatDate, ORDER_STATUS_STYLES } from '../../utils/format';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';
import OrderStatusStepper from '../../components/order/OrderStatusStepper';

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const loadOrder = async () => {
    setLoading(true);
    try {
      const data = await fetchOrderById(id);
      setOrder(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const updated = await cancelOrder(order._id, 'Cancelled by customer');
      setOrder(updated);
      setConfirmCancelOpen(false);
      toast.success('Order cancelled and stock restored');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <Loader text="Loading order tracking..." />;

  if (!order) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700">
        Order not found.
      </div>
    );
  }

  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);
  const needsPayment =
    order.orderStatus !== 'Cancelled' &&
    order.paymentMethod !== 'COD' &&
    order.paymentStatus !== 'Paid';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14433C] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">
              {order.orderNumber}
            </h1>
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                ORDER_STATUS_STYLES[order.orderStatus] || ''
              }`}
            >
              {order.orderStatus}
            </span>
          </div>
          <p className="text-xs text-slate-500">Placed on {formatDate(order.createdAt)}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {needsPayment && (
            <Link
              to={`/payment/${order._id}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14433C] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D]"
            >
              <CreditCard className="h-4 w-4" />
              Complete Payment
            </Link>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancelOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-rose-700 hover:bg-rose-100"
            >
              <XCircle className="h-4 w-4" />
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Progress Stepper */}
      <OrderStatusStepper currentStatus={order.orderStatus} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-[#DCE5E2] bg-white p-6">
            <h2 className="font-serif-display text-lg font-semibold text-[#1A2B28]">Order Items</h2>
            <div className="mt-4 divide-y divide-[#E8EEEC]">
              {order.itemsSnapshot.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-14 w-14 rounded-xl bg-[#D9E8E4]/75 object-contain p-1.5"
                    />
                    <div>
                      <Link
                        to={`/products/${item.productId}`}
                        className="text-sm font-semibold text-[#1A2B28] hover:text-[#14433C]"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(item.price)} × {item.quantity}
                        {item.selectedVariant ? ` · ${item.selectedVariant}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#1A2B28]">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Status Timeline */}
          {order.statusHistory?.length > 0 && (
            <div className="rounded-2xl border border-[#DCE5E2] bg-white p-6">
              <h2 className="font-serif-display text-lg font-semibold text-[#1A2B28]">
                Tracking Timeline
              </h2>
              <div className="mt-4 space-y-3">
                {[...order.statusHistory].reverse().map((entry, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-sm">
                    <div className="mt-1.5 h-2.5 w-2.5 rounded-full bg-[#14433C]" />
                    <div>
                      <p className="font-semibold text-[#1A2B28]">
                        {entry.status}{' '}
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {formatDate(entry.updatedAt)}
                        </span>
                      </p>
                      {entry.note && <p className="text-xs text-slate-500">{entry.note}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Address & Totals */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#DCE5E2] bg-white p-6">
            <h2 className="flex items-center gap-2 font-serif-display text-lg font-semibold text-[#1A2B28]">
              <MapPin className="h-4 w-4 text-[#14433C]" />
              Delivery Address
            </h2>
            <div className="mt-3 space-y-1 text-sm text-slate-600">
              <p className="font-semibold text-[#1A2B28]">{order.addressSnapshot?.fullName}</p>
              <p>{order.addressSnapshot?.street}</p>
              <p>
                {order.addressSnapshot?.city}, {order.addressSnapshot?.state} -{' '}
                {order.addressSnapshot?.postalCode}
              </p>
              <p>{order.addressSnapshot?.country}</p>
              <p className="pt-1 text-xs text-slate-500">Phone: {order.addressSnapshot?.phone}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#C8DDD7] bg-[#E3EFEA] p-6">
            <h2 className="font-serif-display text-lg font-semibold text-[#14433C]">
              Payment Summary
            </h2>
            <div className="mt-3 space-y-2 text-sm text-[#1A2B28]">
              <div className="flex justify-between">
                <span className="text-slate-600">Method</span>
                <span className="font-medium">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Status</span>
                <span className="font-semibold text-[#14433C]">{order.paymentStatus}</span>
              </div>
              {order.transactionId && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600">Reference</span>
                  <span className="font-mono text-[#14433C]">{order.transactionId}</span>
                </div>
              )}
              <div className="border-t border-[#C8DDD7] pt-2 flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span>{formatCurrency(order.totals?.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Shipping</span>
                <span>{formatCurrency(order.totals?.shipping)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tax</span>
                <span>{formatCurrency(order.totals?.tax)}</span>
              </div>
              <div className="border-t border-[#C8DDD7] pt-2 flex justify-between text-base font-bold text-[#14433C]">
                <span>Total</span>
                <span>{formatCurrency(order.totals?.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmCancelOpen}
        title="Cancel Order"
        message={`Are you sure you want to cancel order ${order.orderNumber}? Reserved stock will be returned.`}
        confirmLabel="Yes, Cancel Order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </div>
  );
};

export default OrderDetailPage;
