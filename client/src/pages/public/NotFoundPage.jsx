import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

const NotFoundPage = () => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    <div className="mb-4 rounded-full bg-indigo-50 p-4 text-indigo-600">
      <Compass className="h-10 w-10" />
    </div>
    <h1 className="text-4xl font-bold text-slate-900">404</h1>
    <p className="mt-2 text-lg font-medium text-slate-700">Page not found</p>
    <p className="mt-1 max-w-md text-sm text-slate-500">
      The page you are looking for does not exist or may have been moved.
    </p>
    <Link
      to="/"
      className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition"
    >
      Back to Home
    </Link>
  </div>
);

export default NotFoundPage;
