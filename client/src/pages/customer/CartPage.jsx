import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/format';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import OrderSummaryBox from '../../components/cart/OrderSummaryBox';

const CartPage = () => {
  const { items, totals, loading, updateQty, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const [busyId, setBusyId] = useState(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const handleQtyChange = async (itemId, nextQty) => {
    if (nextQty < 1) return;
    setBusyId(itemId);
    try {
      await updateQty(itemId, nextQty);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmRemove = async () => {
    if (!confirmRemoveId) return;
    setBusyId(confirmRemoveId);
    try {
      await removeItem(confirmRemoveId);
      setConfirmRemoveId(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmClear = async () => {
    try {
      await clearCart();
      setConfirmClearOpen(false);
      toast.success('Cart cleared');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader text="Loading your cart..." />;

  if (!items || items.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title="Your shopping cart is empty"
        description="Browse our catalogue and add products to your cart."
        actionLabel="Start Shopping"
        actionTo="/products"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">
          Shopping Cart ({totals.itemCount} Item{totals.itemCount === 1 ? '' : 's'})
        </h1>

        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          className="rounded-full border border-[#14433C]/40 bg-white px-4 py-1.5 text-xs font-semibold text-[#14433C] hover:bg-[#E3EFEA] transition"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const product = item.productId;
            const maxStock = product?.stock || 0;
            const isBusy = busyId === item._id;

            return (
              <div
                key={item._id}
                className="flex flex-col gap-4 rounded-2xl border border-[#DCE5E2] bg-white p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <Link
                  to={`/products/${product._id}`}
                  className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-[#D9E8E4]/75 p-2.5"
                >
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                </Link>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <Link
                    to={`/products/${product._id}`}
                    className="text-base font-semibold text-[#1A2B28] hover:text-[#14433C]"
                  >
                    {product.title}
                  </Link>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {product.brand || 'SHOPSPHERE'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {item.selectedVariant && (
                      <span className="rounded-full bg-[#E3EFEA] px-2.5 py-0.5 text-[11px] font-medium text-[#14433C]">
                        {item.selectedVariant}
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        maxStock >= item.quantity
                          ? 'bg-[#D9E8E4] text-[#14433C]'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {maxStock > 0 ? `In Stock (${maxStock})` : 'Out of Stock'}
                    </span>
                  </div>

                  {/* Stepper & Price */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center rounded-full border border-[#DCE5E2] bg-white px-1.5">
                        <button
                          type="button"
                          disabled={isBusy || item.quantity <= 1}
                          onClick={() => handleQtyChange(item._id, item.quantity - 1)}
                          className="p-1.5 text-slate-600 hover:text-[#14433C] disabled:opacity-40"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy || item.quantity >= maxStock}
                          onClick={() => handleQtyChange(item._id, item.quantity + 1)}
                          className="p-1.5 text-slate-600 hover:text-[#14433C] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-base font-bold text-[#1A2B28]">
                        {formatCurrency(product.price * item.quantity)}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmRemoveId(item._id)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                      title="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div>
          <OrderSummaryBox
            totals={totals}
            actionSlot={
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#14433C] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </button>
            }
          />
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(confirmRemoveId)}
        title="Remove Item"
        message="Remove this item from your shopping cart?"
        confirmLabel="Remove"
        onConfirm={handleConfirmRemove}
        onCancel={() => setConfirmRemoveId(null)}
      />

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear Cart"
        message="Are you sure you want to remove all items from your cart?"
        confirmLabel="Clear Cart"
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};

export default CartPage;
