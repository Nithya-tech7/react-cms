import type { RequestHandler } from 'express'
import { prisma } from '../config/prisma.js'
import { HttpError } from '../utils/HttpError.js'
import { verifyToken } from '../utils/jwt.js'

export const AUTH_COOKIE = 'token'

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const token: string | undefined = req.cookies?.[AUTH_COOKIE]
  if (!token) {
    throw new HttpError(401, 'Please log in')
  }

  let userId: number
  try {
    userId = verifyToken(token).sub
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again')
  }

  // Read the role from the database, not the token, so a role change or a
  // deleted account takes effect straight away instead of at the next login
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, role: true } })
  if (!user) {
    throw new HttpError(401, 'Your account no longer exists')
  }
  req.user = user
  next()
}