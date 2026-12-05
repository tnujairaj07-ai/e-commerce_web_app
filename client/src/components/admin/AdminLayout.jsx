import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  ArrowLeft,
  FolderTree,
  LayoutDashboard,
  Package,
  ShoppingBag,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
];

const AdminLayout = () => (
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
    {/* Sidebar */}
    <aside className="h-fit rounded-2xl border border-[#C8DDD7] bg-[#E3EFEA] p-4 lg:sticky lg:top-28">
      <div className="border-b border-[#C8DDD7] px-2 pb-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#14433C]">
          Store Admin
        </p>
        <p className="font-serif-display text-lg font-semibold text-[#1A2B28]">
          Management Console
        </p>
      </div>

      <nav className="mt-3 flex flex-row gap-1.5 overflow-x-auto lg:flex-col">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                isActive
                  ? 'bg-[#14433C] text-white shadow-xs'
                  : 'text-[#1A3631] hover:bg-white/70'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 hidden border-t border-[#C8DDD7] pt-3 lg:block">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold text-[#14433C] hover:bg-white/60 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
      </div>
    </aside>

    {/* Main Admin Content */}
    <div className="lg:col-span-4">
      <Outlet />
    </div>
  </div>
);

export default AdminLayout;
