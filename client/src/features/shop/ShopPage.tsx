import { SlidersHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import PageBanner from '@/components/PageBanner'
import Pagination from '@/components/Pagination'
import { usePublicProducts, type ShopFilters } from '@/features/public/api'
import ProductCard from '@/features/public/ProductCard'
import ShopFiltersPanel from './ShopFiltersPanel'

const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
] as const

type Sort = ShopFilters['sort']

export default function ShopPage() {
  // The filters live in the URL (/shop?category=sunglasses&page=2), so links and the Back button work
  const [params, setParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const sortParam = params.get('sort')
  const filters: ShopFilters = {
    page: Number(params.get('page')) || 1,
    search: params.get('search') ?? '',
    category: params.get('category') ?? '',
    frameShape: params.get('frameShape') ?? '',
    brand: params.get('brand') ?? '',
    gender: params.get('gender') ?? '',
    sort: sortOptions.some((option) => option.value === sortParam) ? (sortParam as Sort) : 'newest',
  }
  const { data, isLoading, isError } = usePublicProducts(filters)

  // Change one value in the URL. Changing a filter goes back to page 1.
  function setParam(key: string, value: string) {
    setParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(key, value)
      else next.delete(key)
      if (key !== 'page') next.delete('page')
      return next
    })
  }

  function changePage(page: number) {
    setParam('page', page === 1 ? '' : String(page))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = ['search', 'category', 'frameShape', 'brand', 'gender'].some((key) => params.get(key))
  const meta = data?.meta

  return (
    <>
      <title>Shop eyeglasses &amp; sunglasses | Optica</title>
      <meta name="description" content="Browse eyeglasses, sunglasses and blue-light frames. Filter by shape, brand and more." />

      <PageBanner title="Shop" crumbs={[{ label: 'Shop' }]} />

      <div className="container grid gap-10 py-14 lg:grid-cols-[260px_1fr]">
        <div className={showFilters ? 'block' : 'hidden lg:block'}>
          <ShopFiltersPanel
            values={{ category: filters.category, frameShape: filters.frameShape, brand: filters.brand, gender: filters.gender }}
            onChange={setParam}
          />
        </div>

        <div>
          <div className="mb-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setShowFilters((open) => !open)}
              className="flex items-center gap-2 rounded border px-4 py-2 text-sm lg:hidden"
            >
              <SlidersHorizontal className="size-4" /> Filters
            </button>
            <p className="text-sm text-muted-foreground">
              {meta ? `Showing ${meta.total} ${meta.total === 1 ? 'frame' : 'frames'}` : ' '}
              {filters.search && (
                <>
                  {' '}
                  for <span className="text-ink">"{filters.search}"</span>
                </>
              )}
            </p>
            {hasFilters && (
              <button type="button" onClick={() => setParams({})} className="flex items-center gap-1 text-sm text-brand hover:underline">
                <X className="size-3.5" /> Clear filters
              </button>
            )}
            <label className="ml-auto flex items-center gap-2 text-sm">
              Sort by
              <select
                value={filters.sort}
                onChange={(event) => setParam('sort', event.target.value === 'newest' ? '' : event.target.value)}
                className="h-10 rounded border bg-white px-3"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {isLoading && <p className="text-muted-foreground">Loading frames…</p>}
          {isError && <p className="text-destructive">Couldn't load products. Please try again.</p>}
          {data && data.items.length === 0 && (
            <p className="py-16 text-center text-muted-foreground">No frames match these filters.</p>
          )}

          <div className="grid grid-cols-2 gap-4 md:gap-6 xl:grid-cols-3">
            {data?.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {meta && <Pagination page={meta.page} totalPages={meta.totalPages} onChange={changePage} />}
        </div>
      </div>
    </>
  )
}