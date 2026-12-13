import type { CookieOptions, RequestHandler } from 'express'
import { env } from '../../config/env.js'
import { AUTH_COOKIE } from '../../middleware/requireAuth.js'
import { signToken } from '../../utils/jwt.js'
import { getUserById, loginUser, registerUser } from './auth.service.js'

const isProduction = env.NODE_ENV === 'production'

const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it (protects against XSS)
  secure: isProduction, // HTTPS only in production
  sameSite: isProduction ? 'none' : 'lax', // 'none' lets Vercel and Render (different domains) share it
  maxAge: env.JWT_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000,
  path: '/',
}

export const register: RequestHandler = async (req, res) => {
  const user = await registerUser(req.body)
  res.status(201).json({ user })
}

export const login: RequestHandler = async (req, res) => {
  const user = await loginUser(req.body)
  const token = signToken({ sub: user.id, role: user.role })
  res.cookie(AUTH_COOKIE, token, cookieOptions)
  res.json({ user })
}

export const logout: RequestHandler = (_req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = cookieOptions
  res.clearCookie(AUTH_COOKIE, clearOptions)
  res.json({ message: 'Logged out' })
}

export const me: RequestHandler = async (req, res) => {
  const user = await getUserById(req.user!.id)
  res.json({ user })
}