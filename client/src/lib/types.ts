export type Status = 'DRAFT' | 'PUBLISHED'

// Shape of every list response from the API: { items, meta }
export type Paginated<T> = {
  items: T[]
  meta: { page: number; pageSize: number; total: number; totalPages: number }
}

export type SeoFields = {
  metaTitle: string | null
  metaDescription: string | null
  ogImageUrl: string | null
  canonicalUrl: string | null
}