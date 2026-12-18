import { z } from 'zod'

export const roleSchema = z.enum(['ADMIN', 'EDITOR', 'AUTHOR'])

// Every field is optional: send only what changes. An empty password means "keep the old one".
export const userUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').optional(),
  role: roleSchema.optional(),
  password: z
    .union([z.literal(''), z.string().min(8, 'Password must be at least 8 characters')])
    .optional()
    .transform((value) => value || undefined),
})

export type UserUpdateInput = z.infer<typeof userUpdateSchema>