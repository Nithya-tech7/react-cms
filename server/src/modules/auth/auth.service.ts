import bcrypt from 'bcryptjs'
import { prisma } from '../../config/prisma.js'
import { HttpError } from '../../utils/HttpError.js'
import type { LoginInput, RegisterInput } from './auth.schema.js'

// Fields that are safe to send to the browser (never passwordHash)
const publicUserFields = { id: true, name: true, email: true, role: true, createdAt: true } as const

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) {
    throw new HttpError(409, 'A user with this email already exists')
  }

  const passwordHash = await bcrypt.hash(input.password, 10)
  return prisma.user.create({
    data: { name: input.name, email: input.email, role: input.role, passwordHash },
    select: publicUserFields,
  })
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  // Same message for "no such user" and "wrong password", so attackers can't tell which emails exist
  const passwordOk = user ? await bcrypt.compare(input.password, user.passwordHash) : false
  if (!user || !passwordOk) {
    throw new HttpError(401, 'Invalid email or password')
  }

  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt }
}

export async function getUserById(id: number) {
  const user = await prisma.user.findUnique({ where: { id }, select: publicUserFields })
  if (!user) {
    throw new HttpError(401, 'User no longer exists')
  }
  return user
}