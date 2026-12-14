import { z } from 'zod'

const categoryFields = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  slug: z.string().trim().max(120).optional(),
  sortOrder: z.number().int().min(0),
  imageId: z.number().int().positive().nullish(),
})

export const categoryInputSchema = categoryFields.extend({
  sortOrder: categoryFields.shape.sortOrder.default(0),
})

// No defaults when updating, so unsent fields stay as they are
export const categoryUpdateSchema = categoryFields.partial()

export type CategoryInput = z.infer<typeof categoryInputSchema>
export type CategoryUpdate = z.infer<typeof categoryUpdateSchema>