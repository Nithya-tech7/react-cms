import { Link } from 'react-router'
import GlassesArt from '@/components/GlassesArt'
import SectionTitle from '@/components/SectionTitle'
import { thumbnailUrl } from '@/features/media/api'
import type { PublicCategory } from '@/features/public/types'
import { cn } from '@/lib/utils'

const shapes = ['round', 'aviator', 'square', 'cat-eye', 'round']

function CategoryImage({ category, index, className }: { category: PublicCategory; index: number; className?: string }) {
  return category.image ? (
    <img src={thumbnailUrl(category.image.url, 600)} alt={category.image.altText ?? category.name} className={cn('object-contain', className)} />
  ) : (
    <GlassesArt shape={shapes[index % shapes.length]} className={className} />
  )
}

export default function TopCategories({ categories }: { categories: PublicCategory[] }) {
  const [first, ...rest] = categories
  if (!first) return null

  return (
    <section className="container py-16">
      <SectionTitle>Top Categories</SectionTitle>
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Big tile */}
        <Link to={`/shop?category=${first.slug}`} className="group relative flex min-h-96 flex-col bg-neutral-100 p-10">
          <p className="text-right text-sm text-brand">{first._count.products} frames</p>
          <h3 className="text-right text-3xl font-medium group-hover:text-brand">{first.name}</h3>
          <CategoryImage category={first} index={0} className="mt-auto w-4/5 self-center transition duration-500 group-hover:scale-105" />
          <span className="absolute bottom-10 left-10 flex size-20 flex-col items-center justify-center rounded-full bg-brand text-white">
            <span className="text-xl font-semibold">25%</span>
            <span className="text-xs">Offer</span>
          </span>
        </Link>

        {/* Small tiles, 2 by 2 */}
        <div className="grid gap-6 sm:grid-cols-2">
          {rest.slice(0, 4).map((category, index) => (
            <Link key={category.id} to={`/shop?category=${category.slug}`} className="group flex min-h-44 flex-col bg-neutral-100 p-6">
              <p className="text-right text-xs text-brand">{category._count.products} frames</p>
              <h3 className="text-right text-lg font-medium group-hover:text-brand">{category.name}</h3>
              <CategoryImage category={category} index={index + 1} className="mt-auto w-3/5 self-center transition duration-500 group-hover:scale-105" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}