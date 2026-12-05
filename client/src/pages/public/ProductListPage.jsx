import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { fetchCategories, fetchProducts } from '../../services/productService';
import useDebounce from '../../hooks/useDebounce';
import ProductCard from '../../components/product/ProductCard';
import Pagination from '../../components/common/Pagination';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

const ProductListPage = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 350);

  const activeCategory = slug || searchParams.get('category') || '';
  const activeBrand = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setSearchInput(searchParams.get('search') || '');
  }, [searchParams]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === false || value === null || value === undefined) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.delete('page');

    if (slug && key === 'category') {
      navigate(value ? `/category/${value}` : '/products');
      return;
    }
    setSearchParams(next);
  };

  useEffect(() => {
    const currentUrlSearch = searchParams.get('search') || '';
    if (debouncedSearch !== currentUrlSearch) {
      updateFilter('search', debouncedSearch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchProducts({
          search: searchParams.get('search') || '',
          category: activeCategory,
          brand: activeBrand,
          minPrice,
          maxPrice,
          inStock: inStock ? 'true' : '',
          sort,
          page,
          limit: 12,
        });
        setProducts(data.products);
        setBrands(data.brands || []);
        setPagination(data.pagination);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [searchParams, activeCategory, activeBrand, minPrice, maxPrice, inStock, sort, page]);

  const clearAllFilters = () => {
    setSearchInput('');
    if (slug) {
      navigate('/products');
    } else {
      setSearchParams({});
    }
  };

  const currentCategoryDoc = categories.find(
    (c) => c.slug === activeCategory || c._id === activeCategory
  );

  const startItem = pagination.total === 0 ? 0 : (pagination.page - 1) * 12 + 1;
  const endItem = Math.min(pagination.total, pagination.page * 12);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Page Title */}
      <div>
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-[#14433C]">Home</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-[#14433C]">Shop</Link>
          {currentCategoryDoc && (
            <>
              <span>/</span>
              <span className="font-medium text-[#14433C]">{currentCategoryDoc.name}</span>
            </>
          )}
        </nav>

        <h1 className="font-serif-display mt-2 text-3xl font-semibold text-[#14433C] sm:text-4xl">
          {currentCategoryDoc ? currentCategoryDoc.name : 'All Products'}
        </h1>
      </div>

      {/* Filters Sidebar + Results */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <aside className="h-fit space-y-5 rounded-2xl border border-[#C8DDD7] bg-[#C8DDD7]/65 p-5">
          <h2 className="font-serif-display text-xl font-semibold text-[#14433C]">Filters</h2>

          {/* Search */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#1A2B28]">Search</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Keyword..."
                className="w-full rounded-xl border border-[#B8D1CA] bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#14433C]"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#1A2B28]">Category</label>
            <select
              value={activeCategory}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="w-full rounded-xl border border-[#B8D1CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#14433C]"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name} ({cat.productCount || 0})
                </option>
              ))}
            </select>
          </div>

          {/* Brand */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#1A2B28]">Brand</label>
            <select
              value={activeBrand}
              onChange={(e) => updateFilter('brand', e.target.value)}
              className="w-full rounded-xl border border-[#B8D1CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#14433C]"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#1A2B28]">Price Range</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="w-full rounded-xl border border-[#B8D1CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#14433C]"
              />
              <input
                type="number"
                min="0"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="w-full rounded-xl border border-[#B8D1CA] bg-white px-3 py-2 text-sm outline-none focus:border-[#14433C]"
              />
            </div>
          </div>

          {/* Availability */}
          <div>
            <p className="mb-1.5 text-xs font-bold text-[#1A2B28]">Availability</p>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-[#1A2B28]">
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => updateFilter('inStock', e.target.checked ? 'true' : '')}
                className="h-4 w-4 rounded border-[#14433C] accent-[#14433C]"
              />
              In Stock Only
            </label>
          </div>

          <button
            type="button"
            onClick={clearAllFilters}
            className="w-full rounded-full bg-[#14433C] py-2.5 text-xs font-semibold text-white transition hover:bg-[#0E332D]"
          >
            Reset Filters
          </button>
        </aside>

        {/* Product Results */}
        <div className="lg:col-span-3">
          {/* Top Sort & Count Bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Showing {startItem}–{endItem} of {pagination.total || 0} results
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="rounded-xl border border-[#DCE5E2] bg-white px-3 py-2 text-sm font-medium text-[#1A2B28] outline-none focus:border-[#14433C]"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <Loader text="Fetching products..." />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description="Try clearing some filters or searching for another term."
              actionLabel="Reset Filters"
              onAction={clearAllFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(nextPage) => updateFilter('page', nextPage)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductListPage;
