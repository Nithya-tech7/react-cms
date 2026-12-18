import bcrypt from 'bcryptjs'
import { prisma } from '../../config/prisma.js'
import { HttpError } from '../../utils/HttpError.js'
import type { UserUpdateInput } from './users.schema.js'

const userListFields = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  _count: { select: { posts: true, pages: true, media: true } },
} as const

export function listUsers() {
  return prisma.user.findMany({ orderBy: { createdAt: 'asc' }, select: userListFields })
}

async function findUser(id: number) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user) {
    throw new HttpError(404, 'User not found')
  }
  return user
}

// Stops the last admin from being demoted or deleted, so nobody gets locked out
async function ensureAnotherAdmin(userId: number) {
  const otherAdmins = await prisma.user.count({ where: { role: 'ADMIN', id: { not: userId } } })
  if (otherAdmins === 0) {
    throw new HttpError(400, 'There must be at least one admin')
  }
}

export async function updateUser(id: number, input: UserUpdateInput, currentUserId: number) {
  const user = await findUser(id)
  if (input.role && input.role !== user.role) {
    if (id === currentUserId) {
      throw new HttpError(400, "You can't change your own role")
    }
    if (user.role === 'ADMIN') {
      await ensureAnotherAdmin(id)
    }
  }

  return prisma.user.update({
    where: { id },
    data: {
      name: input.name,
      role: input.role,
      ...(input.password && { passwordHash: await bcrypt.hash(input.password, 10) }),
    },
    select: userListFields,
  })
}

// Their pages, posts and images are handed over to the admin who deletes them,
// so nothing on the website disappears
export async function deleteUser(id: number, currentUserId: number) {
  if (id === currentUserId) {
    throw new HttpError(400, "You can't delete your own account")
  }
  const user = await findUser(id)
  if (user.role === 'ADMIN') {
    await ensureAnotherAdmin(id)
  }

  await prisma.$transaction([
    prisma.page.updateMany({ where: { authorId: id }, data: { authorId: currentUserId } }),
    prisma.post.updateMany({ where: { authorId: id }, data: { authorId: currentUserId } }),
    prisma.media.updateMany({ where: { uploadedById: id }, data: { uploadedById: currentUserId } }),
    prisma.user.delete({ where: { id } }),
  ])
}