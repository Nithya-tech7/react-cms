import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { validate } from '../../middleware/validate.js'
import { listQuerySchema, parseId } from '../../utils/common.schema.js'
import { postInputSchema, postUpdateSchema } from './posts.schema.js'
import { createPost, deletePost, getPost, listPosts, updatePost } from './posts.service.js'

export const postsRouter = Router()

// Any logged-in role. The service decides what each role may do.
postsRouter.use(requireAuth)

postsRouter.get('/', async (req, res) => {
  res.json(await listPosts(listQuerySchema.parse(req.query), req.user!))
})

postsRouter.get('/:id', async (req, res) => {
  res.json(await getPost(parseId(req.params.id), req.user!))
})

postsRouter.post('/', validate(postInputSchema), async (req, res) => {
  res.status(201).json(await createPost(req.body, req.user!))
})

postsRouter.patch('/:id', validate(postUpdateSchema), async (req, res) => {
  res.json(await updatePost(parseId(req.params.id), req.body, req.user!))
})

postsRouter.delete('/:id', async (req, res) => {
  await deletePost(parseId(req.params.id), req.user!)
  res.status(204).end()
})