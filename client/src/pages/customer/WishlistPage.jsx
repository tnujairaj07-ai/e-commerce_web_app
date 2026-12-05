import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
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
        <h1 className="text-2xl font-bold text-slate-900">Saved Wishlist</h1>
        <p className="text-sm text-slate-500">
          {items.length} saved item{items.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <div
            key={product._id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <Link to={`/products/${product._id}`} className="aspect-square overflow-hidden rounded-xl bg-slate-100 p-3">
              <img
                src={product.thumbnail}
                alt={product.title}
                className="h-full w-full object-contain"
              />
            </Link>

            <Link
              to={`/products/${product._id}`}
              className="mt-3 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-indigo-600"
            >
              {product.title}
            </Link>

            <p className="mt-1 text-lg font-bold text-slate-900">{formatCurrency(product.price)}</p>

            <div className="mt-auto flex gap-2 pt-4">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleMoveToCart(product)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {product.stock <= 0 ? 'Out of Stock' : 'Move to Cart'}
              </button>
              <button
                type="button"
                onClick={() => toggleItem(product._id)}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                title="Remove from wishlist"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WishlistPage;
