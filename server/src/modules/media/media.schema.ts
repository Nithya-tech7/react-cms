import { z } from 'zod'
import { listQuerySchema } from '../../utils/common.schema.js'

export const mediaUpdateSchema = z.object({
  altText: z.string().trim().max(190).nullable(),
})

export const mediaListQuerySchema = listQuerySchema.omit({ status: true }).extend({
  pageSize: z.coerce.number().int().min(1).max(100).default(24),
})

export type MediaUpdate = z.infer<typeof mediaUpdateSchema>
export type MediaListQuery = z.infer<typeof mediaListQuerySchema>