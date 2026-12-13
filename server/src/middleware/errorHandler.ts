import type { ErrorRequestHandler, RequestHandler } from 'express'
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