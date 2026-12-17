import { z } from 'zod'
import { listQuerySchema, seoSchema, statusSchema } from '../../utils/common.schema.js'

const optionalShortText = z
  .string()
  .trim()
  .max(100)
  .transform((value) => (value === '' ? null : value))
  .nullish()

const productFields = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(190),
    slug: z.string().trim().max(180).optional(),
    description: z.string().nullish(),
    price: z.coerce.number().positive('Price must be more than 0'),
    salePrice: z.coerce.number().positive().nullish(),
    sku: optionalShortText,
    brand: optionalShortText,
    frameShape: optionalShortText,
    frameColor: optionalShortText,
    gender: z.enum(['MEN', 'WOMEN', 'UNISEX', 'KIDS']),
    isFeatured: z.boolean(),
    status: statusSchema,
    categoryId: z.number().int().positive().nullish(),
    // Media ids in display order; the first one is the main image
    imageIds: z.array(z.number().int().positive()).max(10, 'Up to 10 images per product'),
  })
  .extend(seoSchema.shape)

const salePriceBelowPrice = (data: { price?: number; salePrice?: number | null }) =>
  data.salePrice == null || data.price === undefined || data.salePrice < data.price

const salePriceMessage = { message: 'Sale price must be lower than the price', path: ['salePrice'] }

export const productInputSchema = productFields
  .extend({
    gender: productFields.shape.gender.default('UNISEX'),
    isFeatured: productFields.shape.isFeatured.default(false),
    status: productFields.shape.status.default('DRAFT'),
    imageIds: productFields.shape.imageIds.default([]),
  })
  .refine(salePriceBelowPrice, salePriceMessage)

// No defaults when updating, so unsent fields stay as they are
export const productUpdateSchema = productFields.partial().refine(salePriceBelowPrice, salePriceMessage)

// Extra filters for the product list: ?categoryId=1&brand=Optica&frameShape=Round&featured=true
export const productListQuerySchema = listQuerySchema.extend({
  categoryId: z.coerce.number().int().positive().optional(),
  brand: z.string().trim().optional(),
  frameShape: z.string().trim().optional(),
  featured: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional(),
})

export type ProductInput = z.infer<typeof productInputSchema>
export type ProductUpdate = z.infer<typeof productUpdateSchema>
export type ProductListQuery = z.infer<typeof productListQuerySchema>