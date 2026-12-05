import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';

const NotFoundPage = () => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="relative flex flex-col items-center">
      <div className="mb-[-2.5rem] flex h-36 w-36 items-center justify-center rounded-full bg-[#D9E8E4] text-[#14433C]/50">
        <Compass className="h-20 w-20 stroke-[1.25]" />
      </div>
      <h1 className="font-serif-display relative text-7xl font-bold tracking-tight text-[#14433C] sm:text-8xl">
        404
      </h1>
    </div>

    <p className="font-serif-display mt-2 text-2xl font-medium text-[#14433C] sm:text-3xl">
      Page Not Found
    </p>
    <p className="mt-2 max-w-md text-sm text-slate-500">
      The page you are looking for does not exist or has been moved.
    </p>

    <Link
      to="/"
      className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#14433C] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D]"
    >
      Back to Home
      <ArrowRight className="h-4 w-4" />
    </Link>
  </div>
);

export default NotFoundPage;
