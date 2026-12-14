import { z } from 'zod'
import { seoSchema, statusSchema } from '../../utils/common.schema.js'

const pageFields = z
  .object({
    title: z.string().trim().min(2, 'Title must be at least 2 characters').max(190),
    slug: z.string().trim().max(180).optional(), // leave empty to build it from the title
    content: z.string(),
    status: statusSchema,
  })
  .extend(seoSchema.shape)

// Creating: fill in defaults for anything not sent
export const pageInputSchema = pageFields.extend({
  content: pageFields.shape.content.default(''),
  status: pageFields.shape.status.default('DRAFT'),
})

// Updating: every field optional, and NO defaults, so unsent fields stay as they are
export const pageUpdateSchema = pageFields.partial()

export type PageInput = z.infer<typeof pageInputSchema>
export type PageUpdate = z.infer<typeof pageUpdateSchema>