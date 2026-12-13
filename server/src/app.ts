import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env.js'
import { prisma } from './config/prisma.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { authRouter } from './modules/auth/auth.routes.js'

export const app = express()

app.use(helmet())
app.use(cors({ origin: env.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use(morgan('dev'))

app.get('/api/health', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`
  res.json({ status: 'ok', database: 'connected', time: new Date().toISOString() })
})

app.use('/api/auth', authRouter)

app.use(notFound)
app.use(errorHandler)