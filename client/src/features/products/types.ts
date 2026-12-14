import type { SeoFields, Status } from '@/lib/types'

export type Gender = 'MEN' | 'WOMEN' | 'UNISEX' | 'KIDS'

export type ProductCategory = {
  id: number
  name: string
  slug: string
  sortOrder: number
}

export type Product = SeoFields & {
  id: number
  name: string
  slug: string
  description: string | null
  price: string
  salePrice: string | null
  sku: string | null
  brand: string | null
  frameShape: string | null
  frameColor: string | null
  gender: Gender
  isFeatured: boolean
  status: Status
  categoryId: number | null
  category: { id: number; name: string; slug: string } | null
  updatedAt: string
}

// What we send when creating or editing (OG image and canonical URL come later)
export type ProductPayload = Omit<
  Product,
  'id' | 'category' | 'updatedAt' | 'price' | 'salePrice' | 'ogImageUrl' | 'canonicalUrl'
> & {
  price: number
  salePrice: number | null
}