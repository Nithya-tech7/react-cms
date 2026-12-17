import type { Media } from '@/features/media/types'
import type { SeoFields, Status } from '@/lib/types'

// Pages and posts share almost everything, so one set of screens handles both
export type ContentKind = 'pages' | 'posts'

export type ContentListItem = {
  id: number
  title: string
  slug: string
  status: Status
  updatedAt: string
  publishedAt?: string | null
  author: { id: number; name: string }
}

export type ContentItem = SeoFields & {
  id: number
  title: string
  slug: string
  content: string
  status: Status
  excerpt?: string | null // posts only
  coverImage?: Media | null // posts only
  authorId: number
  updatedAt: string
}

export type ContentPayload = SeoFields & {
  title: string
  slug: string
  content: string
  status: Status
  excerpt?: string | null
  coverImageId?: number | null
}