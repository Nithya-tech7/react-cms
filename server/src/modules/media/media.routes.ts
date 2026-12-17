import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { uploadSingleImage } from '../../middleware/upload.js'
import { validate } from '../../middleware/validate.js'
import { parseId } from '../../utils/common.schema.js'
import { mediaListQuerySchema, mediaUpdateSchema } from './media.schema.js'
import { createMedia, deleteMedia, listMedia, updateMedia } from './media.service.js'

export const mediaRouter = Router()

// Every role can upload (authors need cover images for their posts)
mediaRouter.use(requireAuth)

mediaRouter.get('/', async (req, res) => {
  res.json(await listMedia(mediaListQuerySchema.parse(req.query)))
})

// multipart/form-data with a "file" field and an optional "altText" field
mediaRouter.post('/', uploadSingleImage, async (req, res) => {
  res.status(201).json(await createMedia(req.file, req.body?.altText, req.user!))
})

mediaRouter.patch('/:id', validate(mediaUpdateSchema), async (req, res) => {
  res.json(await updateMedia(parseId(req.params.id), req.body, req.user!))
})

mediaRouter.delete('/:id', async (req, res) => {
  await deleteMedia(parseId(req.params.id), req.user!)
  res.status(204).end()
})