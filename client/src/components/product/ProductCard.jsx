import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Heart, Star } from 'lucide-react';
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

  let badgeText = '';
  if (product.discountPercentage >= 10) {
    badgeText = 'SALE';
  } else if (product.rating >= 4.5) {
    badgeText = 'BEST SELLER';
  } else if (product.stock > 0 && product.stock < 10) {
    badgeText = 'LIMITED';
  }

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
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8E5] bg-white p-3 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/products/${product._id}`}
        className="relative aspect-square overflow-hidden rounded-xl bg-[#D9E8E4]/75"
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105"
        />

        {badgeText && !outOfStock && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-[#14433C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {badgeText}
          </span>
        )}

        {outOfStock && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-slate-800/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            OUT OF STOCK
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-3">
        <Link
          to={`/products/${product._id}`}
          className="line-clamp-2 min-h-10 text-sm font-semibold text-[#1A2B28] hover:text-[#14433C]"
        >
          {product.title}
        </Link>

        {/* Star Rating */}
        <div className="mt-1.5 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-3.5 w-3.5 ${
                  s <= Math.round(product.rating || 0)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-200 fill-slate-200'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-slate-500">
            ({product.reviewCount || Number(product.rating || 0).toFixed(1)})
          </span>
        </div>

        {/* Price */}
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold text-[#1A2B28]">
            {formatCurrency(product.price)}
          </span>
          {originalPrice && (
            <span className="text-xs text-slate-400 line-through">
              {formatCurrency(originalPrice)}
            </span>
          )}
        </div>

        {/* Action Row */}
        <div className="mt-auto flex items-center gap-2 pt-3">
          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleAddToCart}
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#14433C] px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            {!outOfStock && !adding && <ChevronRight className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label="Toggle wishlist"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
              wishlisted
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-[#DCE5E2] bg-white text-slate-500 hover:border-[#14433C] hover:text-[#14433C]'
            }`}
          >
            <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-600' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
