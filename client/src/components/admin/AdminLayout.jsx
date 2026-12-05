import { NavLink, Outlet, Link } from 'react-router-dom';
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
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-20">
      <div className="border-b border-slate-100 pb-3 px-2">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          Store Admin
        </p>
        <p className="text-sm font-semibold text-slate-900">Management Console</p>
      </div>

      <nav className="mt-3 flex flex-row gap-1 overflow-x-auto lg:flex-col">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 hidden border-t border-slate-100 pt-3 lg:block">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-slate-800"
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
