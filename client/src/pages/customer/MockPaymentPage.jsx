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
      <div className="rounded-3xl border-2 border-[#C8DDD7] bg-white p-8 shadow-sm">
        <div className="flex items-start gap-3 rounded-2xl border border-[#C8DDD7] bg-[#E3EFEA] p-4 text-[#14433C]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="text-xs">
            <p className="font-bold uppercase tracking-wide">Sandbox / Mock Payment Flow</p>
            <p className="mt-1 text-[#1A3631]">
              This is a simulated demo payment gateway. No real card numbers or financial credentials are collected or stored.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-2 border-b border-[#DCE5E2] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Order Reference
          </p>
          <div className="flex items-center justify-between">
            <span className="font-serif-display text-lg font-semibold text-[#1A2B28]">
              {order.orderNumber}
            </span>
            <span className="text-2xl font-bold text-[#14433C]">
              {formatCurrency(order.totals?.grandTotal)}
            </span>
          </div>
        </div>

        {order.paymentStatus === 'Paid' ? (
          <div className="mt-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#14433C]" />
            <p className="mt-2 font-semibold text-[#1A2B28]">Payment Already Completed</p>
            <Link
              to={`/order-confirmation/${order._id}`}
              className="mt-4 inline-block rounded-full bg-[#14433C] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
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
                    className={`rounded-full border py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                      paymentMethod === opt.id
                        ? 'border-[#14433C] bg-[#14433C] text-white'
                        : 'border-[#DCE5E2] text-slate-600 hover:border-[#14433C]'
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
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#14433C] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D] disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {processing ? 'Processing...' : 'Simulate Payment Success'}
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulate('fail')}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 py-3 text-xs font-bold uppercase tracking-wider text-rose-700 hover:bg-rose-100 disabled:opacity-50"
              >
                <XCircle className="h-4 w-4" />
                Simulate Payment Failure
              </button>
            </div>

            <div className="text-center">
              <Link to={`/orders/${order._id}`} className="text-xs font-medium text-[#14433C] hover:underline">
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
