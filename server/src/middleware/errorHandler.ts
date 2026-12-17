import type { ErrorRequestHandler, RequestHandler } from 'express'
import { MulterError } from 'multer'
import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { HttpError } from '../utils/HttpError.js'

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      fields: err.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    })
    return
  }

  if (err instanceof MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : err.message
    res.status(400).json({ error: message })
    return
  }

  // Common database errors, turned into friendly messages
  if (err?.code === 'P2002') {
    // MySQL names unique indexes like "Product_sku_key", so the field is the middle part
    const index: string | undefined = err.meta?.driverAdapterError?.cause?.constraint?.index
    const field = index ? index.split('_').slice(1, -1).join('_') : 'value'
    res.status(409).json({ error: `That ${field} is already in use` })
    return
  }
  if (err?.code === 'P2003') {
    res.status(400).json({ error: 'A linked item (such as the category or image) does not exist' })
    return
  }

  const status = err instanceof HttpError ? err.status : 500
  const message = status === 500 ? 'Something went wrong' : err.message

  if (status === 500) {
    console.error(err)
  }

  res.status(status).json({
    error: message,
    ...(env.NODE_ENV === 'development' && status === 500 ? { detail: String(err) } : {}),
  })
}