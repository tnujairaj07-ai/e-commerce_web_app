import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatCurrency, getOriginalPrice } from '../../utils/format';

const ProductCard = ({ product }) => {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleItem } = useWishlist();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const wishlisted = isWishlisted(product._id);
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);
  const outOfStock = product.stock <= 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to add items to your cart.');
      navigate('/login');
      return;
    }
    if (outOfStock) return;

    setAdding(true);
    try {
      const defaultVariant = product.variants?.[0]?.options?.[0] || '';
      await addItem(product._id, 1, defaultVariant);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please log in to save items to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      await toggleItem(product._id);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/products/${product._id}`} className="relative aspect-square overflow-hidden bg-slate-100">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105"
        />

        {product.discountPercentage >= 5 && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}

        {outOfStock && (
          <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-0.5 text-xs font-medium text-white">
            Out of Stock
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label="Toggle wishlist"
          className={`absolute right-3 top-3 rounded-full p-2 shadow-xs transition ${
            wishlisted
              ? 'bg-rose-50 text-rose-600'
              : 'bg-white/90 text-slate-500 hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-600' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="truncate font-medium">{product.brand || 'Generic'}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/products/${product._id}`}
          className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-indigo-600"
        >
          {product.title}
        </Link>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {originalPrice && (
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAddToCart}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <ShoppingCart className="h-4 w-4" />
            {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
