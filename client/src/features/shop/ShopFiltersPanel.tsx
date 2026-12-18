import type { ReactNode } from 'react'
import { useProductFilters } from '@/features/public/api'
import { cn } from '@/lib/utils'

const genders = [
  { value: 'MEN', label: 'Men' },
  { value: 'WOMEN', label: 'Women' },
  { value: 'KIDS', label: 'Kids' },
]

type FilterKey = 'category' | 'frameShape' | 'brand' | 'gender'

type ShopFiltersPanelProps = {
  values: Record<FilterKey, string>
  onChange: (key: FilterKey, value: string) => void
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-b pb-6">
      <h2 className="mb-4 text-lg font-medium">{title}</h2>
      <ul className="flex flex-col gap-2.5 text-sm">{children}</ul>
    </div>
  )
}

function FilterOption({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <li>
      <label
        className={cn(
          'flex cursor-pointer items-center gap-3 hover:text-brand',
          active ? 'font-medium text-ink' : 'text-muted-foreground',
        )}
      >
        <input type="checkbox" checked={active} onChange={onClick} className="size-4 shrink-0 cursor-pointer accent-brand" />
        <span className="flex flex-1 items-center justify-between">{children}</span>
      </label>
    </li>
  )
}

export default function ShopFiltersPanel({ values, onChange }: ShopFiltersPanelProps) {
  const { data } = useProductFilters()
  if (!data) return null

  // Clicking the active option again clears that filter
  const toggle = (key: FilterKey, value: string) => onChange(key, values[key] === value ? '' : value)

  return (
    <aside className="flex flex-col gap-6">
      <FilterGroup title="Categories">
        {data.categories.map((category) => (
          <FilterOption key={category.id} active={values.category === category.slug} onClick={() => toggle('category', category.slug)}>
            <span>{category.name}</span>
            <span className="text-xs">({category._count.products})</span>
          </FilterOption>
        ))}
      </FilterGroup>

      <FilterGroup title="Gender">
        {genders.map((gender) => (
          <FilterOption key={gender.value} active={values.gender === gender.value} onClick={() => toggle('gender', gender.value)}>
            {gender.label}
          </FilterOption>
        ))}
      </FilterGroup>

      {data.frameShapes.length > 0 && (
        <FilterGroup title="Frame shape">
          {data.frameShapes.map((shape) => (
            <FilterOption key={shape} active={values.frameShape === shape} onClick={() => toggle('frameShape', shape)}>
              {shape}
            </FilterOption>
          ))}
        </FilterGroup>
      )}

      {data.brands.length > 0 && (
        <FilterGroup title="Brand">
          {data.brands.map((brand) => (
            <FilterOption key={brand} active={values.brand === brand} onClick={() => toggle('brand', brand)}>
              {brand}
            </FilterOption>
          ))}
        </FilterGroup>
      )}
    </aside>
  )
}