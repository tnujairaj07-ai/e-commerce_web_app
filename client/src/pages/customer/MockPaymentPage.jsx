import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchOrderById, processMockPayment } from '../../services/orderService';
import { formatCurrency } from '../../utils/format';
import Loader from '../../components/common/Loader';

const MockPaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('MOCK_CARD');

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const data = await fetchOrderById(orderId);
        setOrder(data);
        setPaymentMethod(data.paymentMethod || 'MOCK_CARD');
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [orderId]);

  const handleSimulate = async (outcome) => {
    setProcessing(true);
    try {
      const updated = await processMockPayment(order._id, {
        outcome,
        paymentMethod,
      });
      setOrder(updated);
      if (updated.paymentStatus === 'Paid') {
        toast.success('Mock payment succeeded!');
        navigate(`/order-confirmation/${updated._id}`, { replace: true });
      } else {
        toast.error('Simulated payment failed. You can retry below.');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <Loader text="Loading payment simulation..." />;

  if (!order) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700">
        Order not found.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg py-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="text-xs">
            <p className="font-bold uppercase tracking-wide">Sandbox / Mock Payment Flow</p>
            <p className="mt-1">
              This is a simulated demo payment gateway. No real card numbers or financial credentials are collected or stored.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-2 border-b border-slate-200 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Order Reference
          </p>
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-slate-900">{order.orderNumber}</span>
            <span className="text-2xl font-extrabold text-indigo-600">
              {formatCurrency(order.totals?.grandTotal)}
            </span>
          </div>
        </div>

        {order.paymentStatus === 'Paid' ? (
          <div className="mt-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <p className="mt-2 font-semibold text-slate-900">Payment Already Completed</p>
            <Link
              to={`/order-confirmation/${order._id}`}
              className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              View Confirmation
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {order.paymentStatus === 'Failed' && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Previous simulated attempt failed ({order.transactionId}). Try again below.
              </div>
            )}

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Simulated Payment Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'MOCK_CARD', label: 'Mock Card' },
                  { id: 'MOCK_UPI', label: 'Mock UPI' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                      paymentMethod === opt.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulate('success')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {processing ? 'Processing...' : 'Simulate Payment Success'}
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulate('fail')}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-3 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" />
                Simulate Payment Failure
              </button>
            </div>

            <div className="text-center">
              <Link to={`/orders/${order._id}`} className="text-xs font-medium text-slate-500 hover:underline">
                View Order Details
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MockPaymentPage;
