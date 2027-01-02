import { ChevronLeft, ChevronRight } from 'lucide-react';

function Pagination({ page, totalPages, total, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-8 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="pagination-info">
        Page <span className="font-semibold">{page}</span> of <span className="font-semibold">{totalPages}</span>
        {typeof total === 'number' && <> • <span className="font-semibold">{total}</span> {total === 1 ? 'snippet' : 'snippets'} </>}
      </p>
      <div className="pagination">
        <button onClick={() => onPageChange(page - 1)} disabled={page <= 1} className="pagination-btn" aria-label="Previous"><ChevronLeft size={14} /><span className="hidden sm:inline ml-1">Prev</span></button>
        <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} className="pagination-btn" aria-label="Next"><span className="hidden sm:inline mr-1">Next</span><ChevronRight size={14} /></button>
      </div>
    </nav>
  );
}

export default Pagination;