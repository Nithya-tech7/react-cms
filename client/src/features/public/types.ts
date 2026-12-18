import type { Media } from '@/features/media/types'

export type PublicProduct = {
  id: number
  name: string
  slug: string
  description: string | null
  price: string
  salePrice: string | null
  brand: string | null
  frameShape: string | null
  frameColor: string | null
  gender: 'MEN' | 'WOMEN' | 'UNISEX' | 'KIDS'
  sku: string | null
  isFeatured: boolean
  metaTitle: string | null
  metaDescription: string | null
  ogImageUrl: string | null
  canonicalUrl: string | null
  category: { name: string; slug: string } | null
  images: { mediaId: number; sortOrder: number; media: Media }[]
}

export type PublicCategory = {
  id: number
  name: string
  slug: string
  image: Media | null
  _count: { products: number }
}

export type PostCard = {
  id: number
  title: string
  slug: string
  excerpt: string | null
  publishedAt: string | null
  coverImage: Media | null
  author: { name: string }
}

export type PageLink = { title: string; slug: string }

type SeoData = {
  metaTitle: string | null
  metaDescription: string | null
  ogImageUrl: string | null
  canonicalUrl: string | null
}

export type PublicPost = PostCard &
  SeoData & {
    content: string
    updatedAt: string
  }

export type PublicPage = SeoData & {
  id: number
  title: string
  slug: string
  content: string
  updatedAt: string
}