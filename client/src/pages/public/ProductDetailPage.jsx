import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Shield,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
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
        <Link to="/products" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:underline">
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const gallery = product.images?.length ? product.images : [product.thumbnail];
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);
  const outOfStock = product.stock <= 0;
  const wishlisted = isWishlisted(product._id);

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
    <div className="space-y-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-slate-800">Home</Link>
        <span>/</span>
        {product.categoryId && (
          <>
            <Link to={`/category/${product.categoryId.slug}`} className="hover:text-slate-800">
              {product.categoryId.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate font-medium text-slate-800">{product.title}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-2 lg:p-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-2xl bg-slate-100">
            <img
              src={selectedImage || product.thumbnail}
              alt={product.title}
              className="h-full w-full object-contain p-6"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(imgUrl)}
                  className={`h-16 w-16 overflow-hidden rounded-xl border-2 bg-slate-50 p-1 transition ${
                    selectedImage === imgUrl ? 'border-indigo-600' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {product.brand || 'Generic'}
            </span>
            <span className="text-xs text-slate-400">SKU: {product.sku}</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{product.title}</h1>

          <div className="mt-3 flex items-center gap-3">
            <div className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-sm font-semibold text-amber-700">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {Number(product.rating || 0).toFixed(1)}
            </div>
            <span className="text-sm text-slate-500">
              {reviews.length} customer review{reviews.length === 1 ? '' : 's'}
            </span>
            <span
              className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${
                outOfStock
                  ? 'bg-rose-100 text-rose-700'
                  : product.stock < 10
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {outOfStock
                ? 'Out of Stock'
                : product.stock < 10
                ? `Low Stock (${product.stock} left)`
                : `In Stock (${product.stock})`}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {originalPrice && (
              <>
                <span className="text-lg text-slate-400 line-through">
                  {formatCurrency(originalPrice)}
                </span>
                <span className="rounded-md bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                  Save {Math.round(product.discountPercentage)}%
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
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Select {variant.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {variant.options.map((opt) => {
                      const active = selectedVariant === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedVariant(opt)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                            active
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5" />}
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
              <button
                type="button"
                disabled={quantity <= 1 || outOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center text-sm font-semibold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                disabled={quantity >= product.stock || outOfStock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              className={`rounded-xl border p-3 transition ${
                wishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
              title={wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            >
              <Heart className={`h-5 w-5 ${wishlisted ? 'fill-rose-600' : ''}`} />
            </button>
          </div>

          {/* Policies */}
          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 text-xs text-slate-600 sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>{product.shippingInformation || 'Ships in 2-4 days'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>{product.warrantyInformation || '1 year warranty'}</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 text-indigo-600" />
              <span>{product.returnPolicy || '30 days return'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Review Form */}
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Write a Review</h2>
          {isAuthenticated ? (
            <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                  Rating
                </label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="rounded-lg p-1 hover:bg-slate-50"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                  Your Review
                </label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                Sign in
              </Link>{' '}
              to leave a verified review for this product.
            </div>
          )}
        </div>

        {/* Review List */}
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              No reviews yet. Be the first to review this product!
            </div>
          ) : (
            reviews.map((rev) => {
              const canDelete = isAdmin || (user && rev.userId?._id === user._id);
              return (
                <div
                  key={rev._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {rev.userId?.name || 'Customer'}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                      </div>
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
                  <p className="mt-3 text-sm text-slate-600">{rev.comment}</p>
                </div>
              );
            })
          )}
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
