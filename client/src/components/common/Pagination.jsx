import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let p = start; p <= end; p++) pages.push(p);

  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex items-center gap-1 rounded-lg bg-[#C8DDD7] px-3 py-2 text-xs font-semibold text-[#14433C] hover:bg-[#B8D1CA] disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Prev
      </button>

      {start > 1 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className="rounded-lg bg-[#D9E8E4] px-3.5 py-2 text-xs font-semibold text-[#14433C] hover:bg-[#C8DDD7]"
          >
            1
          </button>
          {start > 2 && <span className="px-1 text-slate-400">...</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onPageChange(p)}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            p === page
              ? 'bg-[#14433C] text-white shadow-xs'
              : 'bg-[#D9E8E4] text-[#14433C] hover:bg-[#C8DDD7]'
          }`}
        >
          {p}
        </button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="px-1 text-slate-400">...</span>}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            className="rounded-lg bg-[#D9E8E4] px-3.5 py-2 text-xs font-semibold text-[#14433C] hover:bg-[#C8DDD7]"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex items-center gap-1 rounded-lg bg-[#C8DDD7] px-3 py-2 text-xs font-semibold text-[#14433C] hover:bg-[#B8D1CA] disabled:opacity-40 disabled:cursor-not-allowed transition"
      >
        Next
        <ChevronRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default Pagination;
