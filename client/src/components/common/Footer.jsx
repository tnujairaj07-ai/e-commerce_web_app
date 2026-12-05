import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

const Footer = () => (
  <footer className="mt-auto border-t border-slate-200 bg-white">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
      <div className="flex items-center gap-2 font-semibold text-slate-800">
        <ShoppingBag className="h-4 w-4 text-indigo-600" />
        <span>ShopSphere</span>
        <span className="font-normal text-slate-400">· Full-Stack E-Commerce Capstone</span>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <Link to="/products" className="hover:text-slate-900">
          Catalogue
        </Link>
        <Link to="/cart" className="hover:text-slate-900">
          Cart
        </Link>
        <Link to="/orders" className="hover:text-slate-900">
          My Orders
        </Link>
        <Link to="/profile" className="hover:text-slate-900">
          Account
        </Link>
      </div>
    </div>
  </footer>
);

export default Footer;
