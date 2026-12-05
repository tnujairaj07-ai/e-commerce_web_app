import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Truck, RotateCcw } from 'lucide-react';
import { fetchCategories, fetchProducts } from '../../services/productService';
import ProductCard from '../../components/product/ProductCard';
import Loader from '../../components/common/Loader';

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [dealsProducts, setDealsProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [cats, topRated, topDeals] = await Promise.all([
          fetchCategories(),
          fetchProducts({ sort: 'rating', limit: 8 }),
          fetchProducts({ sort: 'discount', limit: 4 }),
        ]);
        setCategories(cats.slice(0, 8));
        setFeaturedProducts(topRated.products);
        setDealsProducts(topDeals.products);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  if (loading) return <Loader text="Loading storefront..." />;

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5" /> Curated Marketplace
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Everything you need, delivered fast and reliably.
          </h1>
          <p className="mt-4 text-base text-indigo-100 sm:text-lg">
            Explore electronics, fashion, beauty, home essentials, and more—all backed by real-time inventory and live order tracking.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 transition"
            >
              Browse Catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
            >
              Track Orders
            </Link>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: Truck, title: 'Free Shipping Over $50', desc: 'Fast dispatch with real-time tracking updates.' },
          { icon: ShieldCheck, title: 'Secure Checkout', desc: 'Stock-verified orders with clear sandbox payment.' },
          { icon: RotateCcw, title: 'Easy Cancellations', desc: 'Cancel eligible orders anytime before shipment.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
              <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
            </div>
          </div>
        ))}
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Categories Grid */}
      {categories.length > 0 && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
              <p className="text-sm text-slate-500">Explore our most popular departments</p>
            </div>
            <Link to="/products" className="text-sm font-semibold text-indigo-600 hover:underline">
              View all
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 transition hover:border-indigo-300 hover:shadow-sm"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="h-full w-full object-contain p-1 group-hover:scale-105 transition"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                    {cat.name}
                  </p>
                  <p className="text-xs text-slate-500">{cat.productCount || 0} products</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top Rated Products */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Top Rated Products</h2>
            <p className="text-sm text-slate-500">Customer favourites across the store</p>
          </div>
          <Link to="/products?sort=rating" className="text-sm font-semibold text-indigo-600 hover:underline">
            See more
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Best Deals */}
      {dealsProducts.length > 0 && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Best Deals</h2>
              <p className="text-sm text-slate-500">Biggest discounts available right now</p>
            </div>
            <Link to="/products?sort=discount" className="text-sm font-semibold text-indigo-600 hover:underline">
              All deals
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {dealsProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
