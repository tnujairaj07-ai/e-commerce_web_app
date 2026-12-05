import { Link } from 'react-router-dom';
import { Headphones, RotateCcw, ShieldCheck, Truck } from 'lucide-react';

const TRUST_ITEMS = [
  { icon: Truck, title: 'FREE SHIPPING', sub: 'On orders over $50' },
  { icon: ShieldCheck, title: 'SECURE PAYMENT', sub: '100% safe & verified' },
  { icon: RotateCcw, title: 'EASY RETURNS', sub: '30 days return policy' },
  { icon: Headphones, title: 'CUSTOMER SUPPORT', sub: "We're here to help" },
];

const Footer = () => (
  <footer className="mt-auto border-t border-[#DCE5E2] bg-[#E3EFEA]">
    {/* Trust Strip */}
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {TRUST_ITEMS.map(({ icon: Icon, title, sub }) => (
          <div key={title} className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#14433C]/20 bg-white/70 text-[#14433C]">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#14433C]">{title}</p>
              <p className="text-xs text-slate-600">{sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Bottom Bar */}
    <div className="border-t border-[#C8DDD7] bg-[#D6E6E0]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-xs text-[#1A3631] sm:flex-row sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} ShopSphere · Full-Stack E-Commerce Capstone</p>
        <div className="flex flex-wrap items-center gap-5 font-medium">
          <Link to="/products" className="hover:underline">Catalogue</Link>
          <Link to="/cart" className="hover:underline">Cart</Link>
          <Link to="/orders" className="hover:underline">My Orders</Link>
          <Link to="/profile" className="hover:underline">Account</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
