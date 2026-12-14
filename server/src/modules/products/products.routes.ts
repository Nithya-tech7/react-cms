import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { requireRole } from '../../middleware/requireRole.js'
import { validate } from '../../middleware/validate.js'
import { parseId } from '../../utils/common.schema.js'
import { productInputSchema, productListQuerySchema, productUpdateSchema } from './products.schema.js'
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct } from './products.service.js'

export const productsRouter = Router()

productsRouter.use(requireAuth, requireRole('ADMIN', 'EDITOR'))

productsRouter.get('/', async (req, res) => {
  res.json(await listProducts(productListQuerySchema.parse(req.query)))
})

productsRouter.get('/:id', async (req, res) => {
  res.json(await getProduct(parseId(req.params.id)))
})

productsRouter.post('/', validate(productInputSchema), async (req, res) => {
  res.status(201).json(await createProduct(req.body))
})

productsRouter.patch('/:id', validate(productUpdateSchema), async (req, res) => {
  res.json(await updateProduct(parseId(req.params.id), req.body))
})

productsRouter.delete('/:id', async (req, res) => {
  await deleteProduct(parseId(req.params.id))
  res.status(204).end()
})