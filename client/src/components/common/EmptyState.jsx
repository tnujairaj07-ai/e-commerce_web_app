import { PackageOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Try adjusting your filters or exploring our catalogue.',
  actionLabel,
  actionTo,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#C8DDD7] bg-white px-6 py-14 text-center">
    <div className="mb-4 rounded-full bg-[#E3EFEA] p-4 text-[#14433C]">
      <Icon className="h-8 w-8" />
    </div>
    <h3 className="font-serif-display text-xl font-semibold text-[#14433C]">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
    {actionLabel && actionTo && (
      <Link
        to={actionTo}
        className="mt-5 inline-flex items-center rounded-full bg-[#14433C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0E332D] transition"
      >
        {actionLabel}
      </Link>
    )}
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex items-center rounded-full bg-[#14433C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0E332D] transition"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
