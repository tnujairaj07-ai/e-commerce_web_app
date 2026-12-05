import { Link } from 'react-router-dom';
import { Heart, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/format';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const WishlistPage = () => {
  const { items, loading, toggleItem } = useWishlist();
  const { addItem } = useCart();

  const handleMoveToCart = async (product) => {
    if (product.stock <= 0) {
      toast.error('This item is currently out of stock.');
      return;
    }
    try {
      await addItem(product._id, 1);
      await toggleItem(product._id);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <Loader text="Loading your wishlist..." />;

  if (!items || items.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Save products you love by clicking the heart icon while browsing."
        actionLabel="Explore Products"
        actionTo="/products"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">My Wishlist</h1>
        <p className="mt-1 text-sm text-slate-500">
          {items.length} Saved Item{items.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => {
          const outOfStock = product.stock <= 0;
          return (
            <div
              key={product._id}
              className="relative flex flex-col overflow-hidden rounded-2xl border border-[#DCE5E2] bg-white p-3.5 shadow-xs"
            >
              <Link
                to={`/products/${product._id}`}
                className="relative aspect-square overflow-hidden rounded-xl bg-[#D9E8E4]/75 p-4"
              >
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="h-full w-full object-contain"
                />
              </Link>

              <button
                type="button"
                onClick={() => toggleItem(product._id)}
                className="absolute right-5 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-500 shadow-xs hover:bg-rose-50 hover:text-rose-600 transition"
                title="Remove from wishlist"
              >
                <X className="h-4 w-4" />
              </button>

              <Link
                to={`/products/${product._id}`}
                className="mt-3 line-clamp-2 min-h-10 text-sm font-semibold text-[#1A2B28] hover:text-[#14433C]"
              >
                {product.title}
              </Link>

              <div className="mt-1.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3.5 w-3.5 ${
                      s <= Math.round(product.rating || 0)
                        ? 'fill-amber-400 text-amber-400'
                        : 'fill-slate-200 text-slate-200'
                    }`}
                  />
                ))}
                <span className="ml-1 text-xs text-slate-500">
                  ({Number(product.rating || 0).toFixed(1)})
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-base font-bold text-[#1A2B28]">
                  {formatCurrency(product.price)}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    outOfStock
                      ? 'bg-slate-200 text-slate-600'
                      : 'bg-[#D9E8E4] text-[#14433C]'
                  }`}
                >
                  {outOfStock ? 'Out of Stock' : 'In Stock'}
                </span>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => handleMoveToCart(product)}
                className="mt-4 w-full rounded-full bg-[#14433C] py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D] disabled:cursor-not-allowed disabled:bg-[#B8C7C3] disabled:text-white"
              >
                {outOfStock ? 'Out of Stock' : 'Move to Cart'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WishlistPage;
