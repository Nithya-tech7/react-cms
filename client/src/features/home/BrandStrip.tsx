import { cn } from '@/lib/utils'

// Made-up brand names styled as logos. Replace with real partner logos (images) later.
const defaultBrands = [
  { name: 'VISTA', style: 'font-black tracking-[0.3em]' },
  { name: 'Lumen', style: 'font-serif italic text-3xl' },
  { name: 'ORBIT', style: 'font-semibold tracking-widest' },
  { name: 'northline', style: 'font-mono lowercase' },
  { name: 'KIRA.', style: 'font-heading font-bold text-3xl' },
]

export default function BrandStrip({ brands = defaultBrands, className }: { brands?: typeof defaultBrands; className?: string }) {
  return (
    <section className={cn('container py-10', className)} aria-label="Brands we stock">
      <ul className="grid grid-cols-2 items-center gap-8 text-center text-2xl text-neutral-400 sm:grid-cols-3 lg:grid-cols-5">
        {brands.map((brand) => (
          <li key={brand.name} className={cn('transition hover:text-ink', brand.style)}>
            {brand.name}
          </li>
        ))}
      </ul>
    </section>
  )
}