import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { validate } from '../../middleware/validate.js'
import { enquiryInputSchema } from '../enquiries/enquiries.schema.js'
import { createEnquiry } from '../enquiries/enquiries.service.js'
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

// The contact form. No login needed, so the input is checked carefully.
// At most 5 enquiries per visitor (IP address) every 15 minutes, to stop spam floods
const enquiryLimit = rateLimit({
  windowMs: 15 * 60_000,
  limit: 5,
  skipFailedRequests: true, // typos that fail validation don't count
  message: { error: 'Too many messages. Please try again in a few minutes.' },
})

publicRouter.post('/enquiries', enquiryLimit, validate(enquiryInputSchema), async (req, res) => {
  await createEnquiry(req.body)
  res.status(201).json({ message: "Thanks! We'll get back to you soon." })
})