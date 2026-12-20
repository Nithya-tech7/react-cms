import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { prisma } from './config/prisma.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { authRouter } from './modules/auth/auth.routes.js'
import { categoriesRouter } from './modules/categories/categories.routes.js'
import { dashboardRouter } from './modules/dashboard/dashboard.routes.js'
import { mediaRouter } from './modules/media/media.routes.js'
import { pagesRouter } from './modules/pages/pages.routes.js'
import { postsRouter } from './modules/posts/posts.routes.js'
import { productsRouter } from './modules/products/products.routes.js'
import { publicRouter } from './modules/public/public.routes.js'
import { seoRouter } from './modules/seo/seo.routes.js'
import { usersRouter } from './modules/users/users.routes.js'
import { enquiriesRouter } from './modules/enquiries/enquiries.routes.js'

export const app = express()

if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 2)
}

app.use(helmet())
app.use(cors({ origin: env.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(morgan('dev'))

app.get('/api/health', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`
  res.json({ status: 'ok', database: 'connected', time: new Date().toISOString() })
})

app.use('/api/public', publicRouter)
app.use('/api/auth', authRouter)
app.use('/api/pages', pagesRouter)
app.use('/api/posts', postsRouter)
app.use('/api/products', productsRouter)
app.use('/api/categories', categoriesRouter)
app.use('/api/media', mediaRouter)
app.use('/api/users', usersRouter)
app.use('/api/dashboard', dashboardRouter)
app.use('/api/enquiries', enquiriesRouter)
app.use(seoRouter) // /sitemap.xml and /robots.txt

app.use(notFound)
app.use(errorHandler)