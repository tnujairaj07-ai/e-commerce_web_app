import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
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

  const heroShowcase = featuredProducts.slice(0, 4);

  return (
    <div className="space-y-12">
      {/* Hero + Overlapping Value Strip */}
      <div>
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#DCEAE5] via-[#A9CCC3] to-[#1D5B52] px-6 py-12 sm:px-12 sm:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
            <div>
              <h1 className="font-serif-display text-4xl font-semibold leading-tight tracking-tight text-[#112420] sm:text-5xl">
                Curated Essentials for Modern Living
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#1F3A35] sm:text-base">
                Discover our handpicked collection of lifestyle, home, beauty, and tech goods made for everyday life.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-full bg-[#14433C] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#0E332D]"
                >
                  Browse Catalogue
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-2 rounded-full border border-[#14433C]/50 bg-white/40 px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#14433C] backdrop-blur-xs transition hover:bg-white/75"
                >
                  Track Orders
                </Link>
              </div>
            </div>

            {/* Hero Showcase Grid */}
            {heroShowcase.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {heroShowcase.map((item, idx) => (
                  <Link
                    key={item._id}
                    to={`/products/${item._id}`}
                    className={`group overflow-hidden rounded-2xl border border-white/60 bg-white/85 p-3 shadow-md backdrop-blur-xs transition hover:-translate-y-1 ${
                      idx % 2 === 1 ? 'sm:translate-y-3' : ''
                    }`}
                  >
                    <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#E4EFEA]">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Overlapping 3-Column Trust Bar */}
        <section className="relative z-10 mx-auto -mt-6 max-w-4xl px-2">
          <div className="grid grid-cols-1 divide-y divide-[#E2E8E5] rounded-2xl border border-[#DCE5E2] bg-white shadow-md sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              { icon: Truck, title: 'Free Shipping Over $50', sub: 'Fast tracked delivery' },
              { icon: ShieldCheck, title: 'Secure Checkout', sub: 'Stock-verified orders' },
              { icon: RotateCcw, title: 'Easy Cancellations', sub: 'Cancel before dispatch' },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center justify-center gap-3 px-5 py-4">
                <div className="rounded-full bg-[#E3EFEA] p-2.5 text-[#14433C]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#1A2B28]">{title}</p>
                  <p className="text-xs text-slate-500">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Shop by Category */}
      {categories.length > 0 && (
        <section>
          <div className="mb-7 flex items-center justify-center gap-4">
            <span className="h-px flex-1 max-w-24 bg-[#C8DDD7]" />
            <h2 className="text-center text-xs font-bold uppercase tracking-[0.2em] text-[#1A2B28]">
              Shop by Category
            </h2>
            <span className="h-px flex-1 max-w-24 bg-[#C8DDD7]" />
          </div>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 lg:grid-cols-8">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                className="group flex flex-col items-center text-center"
              >
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[#DCE5E2] bg-[#D9E8E4]/75 p-3 transition group-hover:scale-105 group-hover:border-[#14433C]">
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full object-contain"
                      />
                    ) : null}
                  </div>
                  <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#14433C] px-2.5 py-0.5 text-[10px] font-semibold text-white shadow-xs">
                    {cat.productCount || 0} items
                  </span>
                </div>
                <p className="mt-4 line-clamp-1 text-xs font-semibold text-[#1A2B28] group-hover:text-[#14433C]">
                  {cat.name}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top Rated Products */}
      <section>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-4">
            <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-[#1A2B28]">
              Top Rated Products
            </h2>
            <span className="hidden h-px flex-1 max-w-40 bg-[#C8DDD7] sm:block" />
          </div>
          <Link
            to="/products?sort=rating"
            className="rounded-full border border-[#14433C]/40 bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#14433C] hover:bg-[#14433C] hover:text-white transition"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Special Offer Banner */}
      <section className="overflow-hidden rounded-3xl bg-[#14433C] p-6 text-white sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
              Special Offer
            </span>
            <h2 className="font-serif-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
              Discover Limited-Time Storewide Deals
            </h2>
            <p className="mt-3 max-w-md text-sm text-emerald-100/85">
              Save big on top-rated electronics, skincare, home essentials, and accessories before stock runs out.
            </p>
            <Link
              to="/products?sort=discount"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#14433C] hover:bg-[#D9E8E4] transition"
            >
              Shop Deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {dealsProducts.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {dealsProducts.slice(0, 2).map((deal) => (
                <Link
                  key={deal._id}
                  to={`/products/${deal._id}`}
                  className="rounded-2xl bg-[#E4EFEA] p-3 text-[#1A2B28] transition hover:scale-[1.02]"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl bg-white/80">
                    <img
                      src={deal.thumbnail}
                      alt={deal.title}
                      className="h-full w-full object-contain p-2"
                    />
                  </div>
                  <p className="mt-2 truncate text-xs font-semibold">{deal.title}</p>
                  <p className="text-xs font-bold text-[#14433C]">
                    -{Math.round(deal.discountPercentage || 0)}% OFF
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Best Deals Grid */}
      {dealsProducts.length > 0 && (
        <section>
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="flex flex-1 items-center gap-4">
              <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-[#1A2B28]">
                Best Deals
              </h2>
              <span className="hidden h-px flex-1 max-w-40 bg-[#C8DDD7] sm:block" />
            </div>
            <Link
              to="/products?sort=discount"
              className="rounded-full border border-[#14433C]/40 bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#14433C] hover:bg-[#14433C] hover:text-white transition"
            >
              All Deals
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
