import { RotateCcw, ShieldCheck } from 'lucide-react';
import { formatCurrency } from '../../utils/format';

const FREE_SHIPPING_GOAL = 50;

const OrderSummaryBox = ({ totals, items = [], actionSlot }) => {
  const { subtotal = 0, shipping = 0, tax = 0, grandTotal = 0, itemCount = 0 } = totals || {};
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_GOAL) * 100));
  const unlockedFreeShipping = subtotal >= FREE_SHIPPING_GOAL;

  return (
    <div className="rounded-2xl border border-[#C8DDD7] bg-[#E3EFEA] p-6">
      <h2 className="font-serif-display text-xl font-semibold text-[#14433C]">Order Summary</h2>

      {/* Free Shipping Progress */}
      {subtotal > 0 && (
        <div className="mt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
            <div
              className="h-full rounded-full bg-[#14433C] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-center text-xs font-medium text-[#14433C]">
            {unlockedFreeShipping
              ? 'You unlocked Free Shipping!'
              : `Add ${formatCurrency(FREE_SHIPPING_GOAL - subtotal)} more for Free Shipping`}
          </p>
        </div>
      )}

      {/* Optional mini items list (for Checkout view) */}
      {items.length > 0 && (
        <div className="mt-4 space-y-3 border-t border-[#C8DDD7] pt-4">
          {items.map((item) => (
            <div key={item._id} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={item.productId.thumbnail}
                  alt={item.productId.title}
                  className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain p-1"
                />
                <span className="truncate font-medium text-[#1A2B28]">
                  {item.productId.title} × {item.quantity}
                </span>
              </div>
              <span className="shrink-0 font-semibold text-[#14433C]">
                {formatCurrency(item.productId.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 space-y-2.5 border-t border-[#C8DDD7] pt-4 text-sm text-[#1A2B28]">
        <div className="flex justify-between">
          <span className="text-slate-600">
            Subtotal ({itemCount} item{itemCount === 1 ? '' : 's'})
          </span>
          <span className="font-semibold">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Shipping</span>
          <span className="font-semibold text-[#14433C]">
            {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Tax (8%)</span>
          <span className="font-semibold">{formatCurrency(tax)}</span>
        </div>

        <div className="flex justify-between border-t border-[#C8DDD7] pt-3 text-base font-bold text-[#14433C]">
          <span>Grand Total</span>
          <span>{formatCurrency(grandTotal)}</span>
        </div>
      </div>

      {actionSlot && <div className="mt-5">{actionSlot}</div>}

      <div className="mt-4 flex items-center justify-center gap-4 text-[11px] font-medium text-[#1A3631]">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-[#14433C]" /> Secure Payment
        </span>
        <span className="inline-flex items-center gap-1">
          <RotateCcw className="h-3.5 w-3.5 text-[#14433C]" /> Easy Returns
        </span>
      </div>
    </div>
  );
};

export default OrderSummaryBox;
