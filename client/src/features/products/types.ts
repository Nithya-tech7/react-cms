import type { Media } from '@/features/media/types'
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
  images: { mediaId: number; sortOrder: number; media: Media }[] // the list only includes the first one
  updatedAt: string
}

// What we send when creating or editing (OG image and canonical URL come later)
export type ProductPayload = Omit<
  Product,
  'id' | 'category' | 'images' | 'updatedAt' | 'price' | 'salePrice' | 'ogImageUrl' | 'canonicalUrl'
> & {
  price: number
  salePrice: number | null
  imageIds: number[]
}