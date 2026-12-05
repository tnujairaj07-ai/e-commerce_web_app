import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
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
        icon={ShoppingCart}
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
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-500">
            {totals.itemCount} item{totals.itemCount === 1 ? '' : 's'} saved to your account
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmClearOpen(true)}
          className="text-sm font-medium text-rose-600 hover:underline"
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
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link
                  to={`/products/${product._id}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 p-2"
                >
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-contain"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${product._id}`}
                    className="font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {product.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{product.brand}</span>
                    {item.selectedVariant && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                        Variant: {item.selectedVariant}
                      </span>
                    )}
                    <span className={maxStock < item.quantity ? 'font-semibold text-rose-600' : ''}>
                      {maxStock > 0 ? `${maxStock} in stock` : 'Out of stock'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900">
                    {formatCurrency(product.price)} <span className="text-xs font-normal text-slate-400">each</span>
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      disabled={isBusy || item.quantity <= 1}
                      onClick={() => handleQtyChange(item._id, item.quantity - 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={isBusy || item.quantity >= maxStock}
                      onClick={() => handleQtyChange(item._id, item.quantity + 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="min-w-20 text-right font-bold text-slate-900">
                    {formatCurrency(product.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmRemoveId(item._id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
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
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition"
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
