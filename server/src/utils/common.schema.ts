import { z } from 'zod'
import { HttpError } from './HttpError.js'

// SEO fields shared by products, pages and posts. Empty strings become null.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value === '' ? null : value))
    .nullish()

const optionalUrl = z
  .union([z.literal(''), z.url('Enter a full URL starting with https://')])
  .transform((value) => (value === '' ? null : value))
  .nullish()

export const seoSchema = z.object({
  metaTitle: optionalText(70),
  metaDescription: optionalText(320),
  ogImageUrl: optionalUrl,
  canonicalUrl: optionalUrl,
})

export const statusSchema = z.enum(['DRAFT', 'PUBLISHED'])

// ?page=2&pageSize=20&search=round&status=DRAFT
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().optional(),
  status: statusSchema.optional(),
})

export type ListQuery = z.infer<typeof listQuerySchema>

export function paginate(query: ListQuery) {
  return { skip: (query.page - 1) * query.pageSize, take: query.pageSize }
}

export function pageMeta(query: ListQuery, total: number) {
  return { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) }
}

// "/api/pages/12" -> 12, or a 400 error for "/api/pages/abc"
export function parseId(value: string | string[] | undefined): number {
  const id = Number(value)
  if (!Number.isInteger(id) || id < 1) {
    throw new HttpError(400, 'Invalid id')
  }
  return id
}