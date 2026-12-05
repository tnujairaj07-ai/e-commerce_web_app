import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Heart,
  Minus,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  deleteProductReview,
  fetchProductById,
  submitProductReview,
} from '../../services/productService';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatCurrency, formatDate, getOriginalPrice } from '../../utils/format';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleItem } = useWishlist();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewToDelete, setReviewToDelete] = useState(null);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProductById(id);
      setProduct(data.product);
      setReviews(data.reviews || []);
      const imgs = data.product.images?.length ? data.product.images : [data.product.thumbnail];
      setSelectedImage(imgs[0] || '');
      const defaultOpt = data.product.variants?.[0]?.options?.[0] || '';
      setSelectedVariant(defaultOpt);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <Loader text="Loading product details..." />;

  if (error || !product) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="font-semibold text-rose-700">{error || 'Product not found'}</p>
        <Link to="/products" className="mt-4 inline-block text-sm font-medium text-[#14433C] hover:underline">
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const gallery = product.images?.length ? product.images : [product.thumbnail];
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);
  const outOfStock = product.stock <= 0;
  const wishlisted = isWishlisted(product._id);

  // Compute star distribution from real reviews
  const starCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length;
    const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to add items to your cart.');
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addItem(product._id, quantity, selectedVariant);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to save items.');
      navigate('/login');
      return;
    }
    try {
      await toggleItem(product._id);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.error('Please write a review comment.');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitProductReview(product._id, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      toast.success('Review submitted!');
      setReviewComment('');
      await loadProduct();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async () => {
    if (!reviewToDelete) return;
    try {
      await deleteProductReview(reviewToDelete);
      toast.success('Review deleted');
      setReviewToDelete(null);
      await loadProduct();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-[#14433C]">Home</Link>
        <span>/</span>
        {product.categoryId && (
          <>
            <Link to={`/category/${product.categoryId.slug}`} className="hover:text-[#14433C]">
              {product.categoryId.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate font-semibold text-[#14433C]">{product.title}</span>
      </nav>

      {/* Main Product View */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-2xl border border-[#DCE5E2] bg-[#D9E8E4]/75">
            <img
              src={selectedImage || product.thumbnail}
              alt={product.title}
              className="h-full w-full object-contain p-8"
            />
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {gallery.slice(0, 4).map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 bg-[#E4EFEA] p-2 transition ${
                    selectedImage === imgUrl
                      ? 'border-[#14433C]'
                      : 'border-transparent hover:border-[#B8D1CA]'
                  }`}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Product Details */}
        <div className="flex flex-col">
          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full bg-[#D9E8E4] px-3 py-1 font-semibold text-[#14433C]">
              {product.brand || 'Generic'}
            </span>
            <span className="text-slate-400">SKU: {product.sku}</span>
          </div>

          <h1 className="font-serif-display mt-3 text-3xl font-semibold text-[#1A2B28] sm:text-4xl">
            {product.title}
          </h1>

          {/* Rating & Stock */}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s <= Math.round(product.rating || 0)
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-slate-200 text-slate-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-slate-500">
              ({reviews.length} Review{reviews.length === 1 ? '' : 's'})
            </span>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                outOfStock
                  ? 'bg-rose-100 text-rose-700'
                  : product.stock < 10
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-[#D9E8E4] text-[#14433C]'
              }`}
            >
              {outOfStock
                ? 'Out of Stock'
                : product.stock < 10
                ? `Low Stock (${product.stock} left)`
                : `In Stock (${product.stock})`}
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#1A2B28]">
              {formatCurrency(product.price)}
            </span>
            {originalPrice && (
              <>
                <span className="text-lg text-slate-400 line-through">
                  {formatCurrency(originalPrice)}
                </span>
                <span className="rounded-full bg-[#14433C] px-3 py-0.5 text-xs font-bold text-white">
                  {Math.round(product.discountPercentage)}% OFF
                </span>
              </>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">{product.description}</p>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="mt-6 space-y-4">
              {product.variants.map((variant) => (
                <div key={variant.name}>
                  <p className="mb-2 text-xs font-semibold text-slate-700">{variant.name}</p>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((opt) => {
                      const active = selectedVariant === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedVariant(opt)}
                          className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                            active
                              ? 'border-[#14433C] bg-[#14433C] text-white'
                              : 'border-[#DCE5E2] bg-white text-[#1A2B28] hover:border-[#14433C]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity & Add to Cart */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-[#DCE5E2] bg-white px-2">
              <button
                type="button"
                disabled={quantity <= 1 || outOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 text-slate-600 hover:text-[#14433C] disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-9 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                disabled={quantity >= product.stock || outOfStock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-2.5 text-slate-600 hover:text-[#14433C] disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#14433C] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
              {!outOfStock && !adding && <ArrowRight className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${
                wishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-[#DCE5E2] bg-white text-slate-600 hover:border-[#14433C]'
              }`}
              title={wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-600' : ''}`} />
            </button>
          </div>

          {/* Policies Sage Card */}
          <div className="mt-6 space-y-2 rounded-2xl bg-[#D9E8E4]/75 p-4 text-xs text-[#14433C]">
            <div className="rounded-xl border border-[#B8D1CA] bg-white/50 px-3.5 py-2 font-medium">
              <strong>Shipping:</strong> {product.shippingInformation || 'Ships in 2-4 business days'}
            </div>
            <div className="rounded-xl border border-[#B8D1CA] bg-white/50 px-3.5 py-2 font-medium">
              <strong>Warranty:</strong> {product.warrantyInformation || '1-Year Warranty Guaranteed'}
            </div>
            <div className="rounded-xl border border-[#B8D1CA] bg-white/50 px-3.5 py-2 font-medium">
              <strong>Returns:</strong> {product.returnPolicy || '30-Day Easy Returns'}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-4">
          <h2 className="font-serif-display text-xl font-semibold uppercase tracking-wide text-[#1A2B28]">
            Customer Reviews
          </h2>
          <span className="h-px flex-1 bg-[#C8DDD7]" />
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Rating Summary & Write Review */}
          <div className="h-fit rounded-2xl border border-[#DCE5E2] bg-white p-6 space-y-5">
            <div className="flex items-center gap-5">
              <div className="text-center">
                <p className="text-4xl font-bold text-[#1A2B28]">
                  {Number(product.rating || 0).toFixed(1)}
                </p>
                <div className="mt-1 flex justify-center gap-0.5">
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
                </div>
              </div>

              <div className="flex-1 space-y-1.5">
                {starCounts.map(({ star, pct }) => (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-6 text-slate-600">{star}★</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[#14433C]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E2E8E5] pt-5">
              <h3 className="text-base font-semibold text-[#1A2B28]">Write a Review</h3>
              {isAuthenticated ? (
                <form onSubmit={handleReviewSubmit} className="mt-3 space-y-3">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="rounded-lg p-1 hover:bg-[#F7F4EE]"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= reviewRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your thoughts on this product..."
                    className="w-full rounded-xl border border-[#DCE5E2] p-3 text-sm outline-none focus:border-[#14433C]"
                  />

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full rounded-full bg-[#14433C] py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D] disabled:opacity-50"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  <Link to="/login" className="font-semibold text-[#14433C] hover:underline">
                    Sign in
                  </Link>{' '}
                  to leave a verified review.
                </p>
              )}
            </div>
          </div>

          {/* Review Cards */}
          <div className="space-y-4 lg:col-span-2">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#C8DDD7] bg-white p-10 text-center text-sm text-slate-500">
                No reviews yet. Be the first to review this product!
              </div>
            ) : (
              reviews.map((rev) => {
                const canDelete = isAdmin || (user && rev.userId?._id === user._id);
                return (
                  <div
                    key={rev._id}
                    className="rounded-2xl border border-[#DCE5E2] bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-4 w-4 ${
                                s <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-slate-200 text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-[#1A2B28]">
                          {rev.userId?.name || 'Customer'}{' '}
                          <span className="font-normal text-slate-400">
                            | {formatDate(rev.createdAt)}
                          </span>
                        </p>
                      </div>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setReviewToDelete(rev._id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete review"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm text-slate-600">{rev.comment}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <ConfirmModal
        isOpen={Boolean(reviewToDelete)}
        title="Delete Review"
        message="Are you sure you want to remove this review?"
        confirmLabel="Delete"
        onConfirm={handleDeleteReview}
        onCancel={() => setReviewToDelete(null)}
      />
    </div>
  );
};

export default ProductDetailPage;
