import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireRole } from '../../middleware/requireRole.js'
import { validate } from '../../middleware/validate.js'
import { parseId } from '../../utils/common.schema.js'
import { registerSchema } from '../auth/auth.schema.js'
import { registerUser } from '../auth/auth.service.js'
import { userUpdateSchema } from './users.schema.js'
import { deleteUser, listUsers, updateUser } from './users.service.js'

// Managing users is for admins only
export const usersRouter = Router()

usersRouter.use(requireAuth, requireRole('ADMIN'))

usersRouter.get('/', async (_req, res) => {
  res.json(await listUsers())
})

// Same rules as /api/auth/register
usersRouter.post('/', validate(registerSchema), async (req, res) => {
  res.status(201).json(await registerUser(req.body))
})

usersRouter.patch('/:id', validate(userUpdateSchema), async (req, res) => {
  res.json(await updateUser(parseId(req.params.id), req.body, req.user!.id))
})

usersRouter.delete('/:id', async (req, res) => {
  await deleteUser(parseId(req.params.id), req.user!.id)
  res.status(204).end()
})