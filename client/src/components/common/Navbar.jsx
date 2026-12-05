import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-xs font-semibold uppercase tracking-wider transition pb-1 border-b-2 ${
      isActive
        ? 'text-white border-white'
        : 'text-emerald-100/85 border-transparent hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top Announcement Bar */}
      <div className="bg-[#0E332D] text-[11px] text-emerald-100/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-emerald-300" />
            <span>Free Shipping on Orders Over $50</span>
          </div>
          <div className="hidden items-center gap-4 sm:flex">
            <Link to="/orders" className="hover:text-white transition">Track Order</Link>
            <span className="text-emerald-700">|</span>
            <Link to="/products" className="hover:text-white transition">Catalogue</Link>
            <span className="text-emerald-700">|</span>
            <Link to="/profile" className="hover:text-white transition">My Account</Link>
          </div>
        </div>
      </div>

      {/* Main Forest-Teal Nav Bar */}
      <div className="bg-[#14433C] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-300/40 bg-[#1B554C] text-emerald-100">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="font-serif-display text-xl font-semibold tracking-tight text-white">
              ShopSphere
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-6 lg:flex">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              Shop
            </NavLink>
            <NavLink to="/products?sort=discount" className={() => 'text-xs font-semibold uppercase tracking-wider text-emerald-100/85 hover:text-white transition pb-1 border-b-2 border-transparent'}>
              Deals
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/orders" className={navLinkClass}>
                My Orders
              </NavLink>
            )}
            {isAdmin && (
              <NavLink
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C8DDD7] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#14433C] hover:bg-white transition"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Admin
              </NavLink>
            )}
          </nav>

          {/* Desktop Search & Icons */}
          <div className="hidden items-center gap-3 md:flex">
            <form onSubmit={handleSearch} className="w-56 lg:w-64">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-lg bg-white py-1.5 pl-3 pr-9 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-emerald-300"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-[#14433C]"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            {isAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/wishlist"
                  title="Wishlist"
                  className="relative rounded-full p-2 text-emerald-100 hover:bg-[#1B554C] hover:text-white transition"
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D9E8E4] px-1 text-[10px] font-bold text-[#14433C]">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/cart"
                  title="Shopping Cart"
                  className="relative rounded-full p-2 text-emerald-100 hover:bg-[#1B554C] hover:text-white transition"
                >
                  <ShoppingBag className="h-5 w-5" />
                  {itemCount > 0 && (
                    <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D9E8E4] px-1 text-[10px] font-bold text-[#14433C]">
                      {itemCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/profile"
                  title={`Profile (${user.name})`}
                  className="flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-[#1B554C] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#23665C] transition"
                >
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-20 truncate">{user.name}</span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  className="rounded-full p-2 text-emerald-200 hover:bg-rose-500/20 hover:text-rose-200 transition"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-100 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-[#C8DDD7] px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#14433C] hover:bg-white transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-emerald-100 hover:bg-[#1B554C] md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-[#DCE5E2] bg-white px-4 py-4 text-slate-800 md:hidden">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-[#DCE5E2] bg-[#F7F4EE] py-2 pl-9 pr-4 text-sm outline-none focus:border-[#14433C]"
              />
            </div>
          </form>

          <div className="flex flex-col gap-1.5">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#E4EFEA]">
              Home
            </Link>
            <Link to="/products" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#E4EFEA]">
              Shop Products
            </Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="rounded-xl bg-[#D9E8E4] px-3 py-2 text-sm font-semibold text-[#14433C]">
                Admin Dashboard
              </Link>
            )}
            {isAuthenticated ? (
              <>
                <Link to="/cart" onClick={() => setMobileOpen(false)} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#E4EFEA]">
                  <span>Shopping Cart</span>
                  <span className="rounded-full bg-[#14433C] px-2 py-0.5 text-xs text-white">{itemCount}</span>
                </Link>
                <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#E4EFEA]">
                  <span>Wishlist</span>
                  <span className="rounded-full bg-[#14433C] px-2 py-0.5 text-xs text-white">{wishlistCount}</span>
                </Link>
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#E4EFEA]">
                  <Package className="h-4 w-4" /> My Orders
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-[#E4EFEA]">
                  <User className="h-4 w-4" /> Profile ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full border border-[#14433C] py-2 text-center text-sm font-semibold text-[#14433C]">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 rounded-full bg-[#14433C] py-2 text-center text-sm font-semibold text-white">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
