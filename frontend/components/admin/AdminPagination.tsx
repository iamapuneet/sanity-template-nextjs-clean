'use client'

import React, { useMemo } from 'react'

interface AdminPaginationProps {
  totalItems: number
  currentPage: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  itemLabel?: string
  pageSizeOptions?: number[]
}

export default function AdminPagination({
  totalItems,
  currentPage,
  pageSize,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'items',
  pageSizeOptions = [10, 20, 50, 100],
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(Math.max(1, currentPage), totalPages)
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1
  const endItem = Math.min(safePage * pageSize, totalItems)

  const pageNumbers = useMemo(() => {
    const pages: Array<number | 'ellipsis'> = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
      return pages
    }
    pages.push(1)
    if (safePage > 3) pages.push('ellipsis')
    const start = Math.max(2, safePage - 1)
    const end = Math.min(totalPages - 1, safePage + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    if (safePage < totalPages - 2) pages.push('ellipsis')
    pages.push(totalPages)
    return pages
  }, [totalPages, safePage])

  if (totalItems === 0) return null

  return (
    <div className="px-4 py-3 border-t border-[#222222] bg-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3 flex-wrap">
        <span className="font-mono text-[#A1A1AA]">
          Showing <strong className="text-[#FAFAFA]">{startItem}–{endItem}</strong> of{' '}
          <strong className="text-[#FAFAFA]">{totalItems}</strong> {itemLabel}
        </span>

        {onPageSizeChange && (
          <select
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value))
              onPageChange(1)
            }}
            className="bg-[#181818] border border-[#2B2B2B] rounded-lg px-2 py-1 text-[11px] font-mono text-[#FAFAFA] focus:outline-hidden"
            aria-label="Rows per page"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt} / page
              </option>
            ))}
          </select>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            className="px-2.5 py-1 rounded-lg bg-[#181818] hover:bg-[#222222] disabled:opacity-40 disabled:cursor-not-allowed border border-[#2B2B2B] text-xs font-semibold text-[#FAFAFA] cursor-pointer transition-colors"
          >
            ← Prev
          </button>

          {pageNumbers.map((p, idx) =>
            p === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-1.5 text-[#71717A] font-mono">
                ...
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                className={`min-w-[28px] h-7 px-2 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer border ${
                  p === safePage
                    ? 'bg-[#FAFAFA] text-[#090909] border-[#FAFAFA]'
                    : 'bg-[#181818] text-[#A1A1AA] hover:text-[#FAFAFA] border-[#2B2B2B]'
                }`}
              >
                {p}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            className="px-2.5 py-1 rounded-lg bg-[#181818] hover:bg-[#222222] disabled:opacity-40 disabled:cursor-not-allowed border border-[#2B2B2B] text-xs font-semibold text-[#FAFAFA] cursor-pointer transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
