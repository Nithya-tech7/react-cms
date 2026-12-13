import type { RequestHandler } from 'express'
import type { Role } from '../generated/prisma/enums.js'
import { HttpError } from '../utils/HttpError.js'

// Use after requireAuth, e.g. requireRole('ADMIN', 'EDITOR')
export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      throw new HttpError(401, 'Please log in')
    }
    if (!roles.includes(req.user.role)) {
      throw new HttpError(403, 'You do not have permission to do this')
    }
    next()
  }
}