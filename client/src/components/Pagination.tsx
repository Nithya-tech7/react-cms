import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type PaginationProps = {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

// Numbered page buttons; hidden when there is only one page
export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
  const buttonClass = 'flex size-10 items-center justify-center rounded-full border text-sm transition'

  return (
    <nav aria-label="Pagination" className="mt-12 flex justify-center gap-2">
      <button
        type="button"
        className={cn(buttonClass, 'hover:border-brand disabled:opacity-40')}
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" />
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          onClick={() => onChange(number)}
          aria-current={number === page ? 'page' : undefined}
          className={cn(buttonClass, number === page ? 'border-brand bg-brand text-white' : 'hover:border-brand')}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        className={cn(buttonClass, 'hover:border-brand disabled:opacity-40')}
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}