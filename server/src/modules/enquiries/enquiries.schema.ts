import { z } from 'zod'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullish()

// What the public contact form sends
export const enquiryInputSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid email')),
  phone: optionalText(30),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(2000, 'Keep it under 2000 characters'),
  productSlug: optionalText(191),
  // Hidden "website" field: people never see it, so only spam bots fill it in
  website: z.string().optional(),
})

export const enquiryListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  unread: z.enum(['true']).optional(), // ?unread=true shows only new ones
})

export const enquiryUpdateSchema = z.object({
  isRead: z.boolean(),
})

export type EnquiryInput = z.infer<typeof enquiryInputSchema>
export type EnquiryListQuery = z.infer<typeof enquiryListQuerySchema>