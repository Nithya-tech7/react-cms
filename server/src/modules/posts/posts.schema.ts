import { z } from 'zod'
import { seoSchema, statusSchema } from '../../utils/common.schema.js'

const postFields = z
  .object({
    title: z.string().trim().min(2, 'Title must be at least 2 characters').max(190),
    slug: z.string().trim().max(180).optional(),
    excerpt: z.string().trim().max(500).nullish(),
    content: z.string(),
    status: statusSchema,
    coverImageId: z.number().int().positive().nullish(),
  })
  .extend(seoSchema.shape)

export const postInputSchema = postFields.extend({
  content: postFields.shape.content.default(''),
  status: postFields.shape.status.default('DRAFT'),
})

// No defaults when updating, so unsent fields stay as they are
export const postUpdateSchema = postFields.partial()

export type PostInput = z.infer<typeof postInputSchema>
export type PostUpdate = z.infer<typeof postUpdateSchema>