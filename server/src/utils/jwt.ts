import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import type { Role } from '../generated/prisma/enums.js'

export type TokenPayload = {
  sub: number
  role: Role
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: `${env.JWT_EXPIRES_IN_DAYS}d` })
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET)
  if (typeof decoded === 'string') {
    throw new Error('Invalid token payload')
  }
  return { sub: Number(decoded.sub), role: decoded.role as Role }
}