import { z } from 'zod'

export const publicProductQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(48).default(12),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(), // category slug
  frameShape: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  gender: z.enum(['MEN', 'WOMEN', 'UNISEX', 'KIDS']).optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc']).default('newest'),
})

export const publicPostQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(9),
})

export type PublicProductQuery = z.infer<typeof publicProductQuerySchema>
export type PublicPostQuery = z.infer<typeof publicPostQuerySchema>