import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireRole } from '../../middleware/requireRole.js'
import { validate } from '../../middleware/validate.js'
import { login, logout, me, register } from './auth.controller.js'
import { loginSchema, registerSchema } from './auth.schema.js'

export const authRouter = Router()

authRouter.post('/login', validate(loginSchema), login)
authRouter.post('/logout', logout)
authRouter.get('/me', requireAuth, me)
// Only admins can create new users (there is no public sign-up in a CMS)
authRouter.post('/register', requireAuth, requireRole('ADMIN'), validate(registerSchema), register)