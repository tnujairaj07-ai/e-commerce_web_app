import { formatCurrency } from '../../utils/format';

const OrderSummaryBox = ({ totals, actionSlot }) => {
  const { subtotal = 0, shipping = 0, tax = 0, grandTotal = 0, itemCount = 0 } = totals || {};

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
      <div className="mt-4 space-y-3 text-sm text-slate-600">
        <div className="flex justify-between">
          <span>Subtotal ({itemCount} item{itemCount === 1 ? '' : 's'})</span>
          <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping</span>
          <span className="font-medium text-slate-900">
            {shipping === 0 ? (
              <span className="text-emerald-600">Free</span>
            ) : (
              formatCurrency(shipping)
            )}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Estimated Tax (8%)</span>
          <span className="font-medium text-slate-900">{formatCurrency(tax)}</span>
        </div>
        {subtotal > 0 && subtotal < 50 && (
          <p className="rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-700">
            Add {formatCurrency(50 - subtotal)} more for free shipping!
          </p>
        )}
        <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-bold text-slate-900">
          <span>Grand Total</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
      </div>
      {actionSlot && <div className="mt-6">{actionSlot}</div>}
    </div>
  );
};

export default OrderSummaryBox;
