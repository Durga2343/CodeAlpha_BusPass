import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null

  return (
    <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#E7DECE] bg-white px-4 py-3">
      <span className="text-xs font-semibold text-[#57534E]">
        Page <strong className="text-[#1C1917]">{page}</strong> of{' '}
        <strong className="text-[#1C1917]">{totalPages}</strong>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-1.5 text-xs font-bold text-[#1C1917] transition hover:border-[#EA580C] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-1.5 text-xs font-bold text-[#1C1917] transition hover:border-[#EA580C] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

