import type { RequestHandler } from 'express'
import { HttpError } from '../utils/HttpError.js'
import { verifyToken } from '../utils/jwt.js'

export const AUTH_COOKIE = 'token'

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token: string | undefined = req.cookies?.[AUTH_COOKIE]
  if (!token) {
    throw new HttpError(401, 'Please log in')
  }

  try {
    const payload = verifyToken(token)
    req.user = { id: payload.sub, role: payload.role }
    next()
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again')
  }
}