import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireRole } from '../../middleware/requireRole.js'
import { validate } from '../../middleware/validate.js'
import { listQuerySchema, parseId } from '../../utils/common.schema.js'
import { pageInputSchema, pageUpdateSchema } from './pages.schema.js'
import { createPage, deletePage, getPage, listPages, updatePage } from './pages.service.js'

export const pagesRouter = Router()

// Every route here: logged in, and Admin or Editor
pagesRouter.use(requireAuth, requireRole('ADMIN', 'EDITOR'))

pagesRouter.get('/', async (req, res) => {
  res.json(await listPages(listQuerySchema.parse(req.query)))
})

pagesRouter.get('/:id', async (req, res) => {
  res.json(await getPage(parseId(req.params.id)))
})

pagesRouter.post('/', validate(pageInputSchema), async (req, res) => {
  res.status(201).json(await createPage(req.body, req.user!.id))
})

pagesRouter.patch('/:id', validate(pageUpdateSchema), async (req, res) => {
  res.json(await updatePage(parseId(req.params.id), req.body))
})

pagesRouter.delete('/:id', async (req, res) => {
  await deletePage(parseId(req.params.id))
  res.status(204).end()
})