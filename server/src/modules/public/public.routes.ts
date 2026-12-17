import { Router } from 'express'
import { publicPostQuerySchema, publicProductQuerySchema } from './public.schema.js'
import {
  getHomeData,
  getProductFilters,
  getPublicPage,
  getPublicPost,
  getPublicProduct,
  listPublicCategories,
  listPublicPageLinks,
  listPublicPosts,
  listPublicProducts,
} from './public.service.js'

// No login needed: this is what the public website reads
export const publicRouter = Router()

publicRouter.get('/home', async (_req, res) => {
  res.json(await getHomeData())
})

publicRouter.get('/products', async (req, res) => {
  res.json(await listPublicProducts(publicProductQuerySchema.parse(req.query)))
})

publicRouter.get('/products/filters', async (_req, res) => {
  res.json(await getProductFilters())
})

publicRouter.get('/products/:slug', async (req, res) => {
  res.json(await getPublicProduct(req.params.slug))
})

publicRouter.get('/categories', async (_req, res) => {
  res.json(await listPublicCategories())
})

publicRouter.get('/posts', async (req, res) => {
  res.json(await listPublicPosts(publicPostQuerySchema.parse(req.query)))
})

publicRouter.get('/posts/:slug', async (req, res) => {
  res.json(await getPublicPost(req.params.slug))
})

publicRouter.get('/pages', async (_req, res) => {
  res.json(await listPublicPageLinks())
})

publicRouter.get('/pages/:slug', async (req, res) => {
  res.json(await getPublicPage(req.params.slug))
})