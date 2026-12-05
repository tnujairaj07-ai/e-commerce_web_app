const Loader = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
    <p className="text-sm font-medium text-slate-500">{text}</p>
  </div>
);

export default Loader;
