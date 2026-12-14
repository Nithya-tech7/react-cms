import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireRole } from '../../middleware/requireRole.js'
import { validate } from '../../middleware/validate.js'
import { parseId } from '../../utils/common.schema.js'
import { categoryInputSchema, categoryUpdateSchema } from './categories.schema.js'
import { createCategory, deleteCategory, listCategories, updateCategory } from './categories.service.js'

export const categoriesRouter = Router()

categoriesRouter.use(requireAuth, requireRole('ADMIN', 'EDITOR'))

categoriesRouter.get('/', async (_req, res) => {
  res.json(await listCategories())
})

categoriesRouter.post('/', validate(categoryInputSchema), async (req, res) => {
  res.status(201).json(await createCategory(req.body))
})

categoriesRouter.patch('/:id', validate(categoryUpdateSchema), async (req, res) => {
  res.json(await updateCategory(parseId(req.params.id), req.body))
})

categoriesRouter.delete('/:id', async (req, res) => {
  await deleteCategory(parseId(req.params.id))
  res.status(204).end()
})