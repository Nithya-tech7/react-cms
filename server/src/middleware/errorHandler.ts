import type { ErrorRequestHandler, RequestHandler } from 'express'
import { env } from '../config/env.js'
import { HttpError } from '../utils/HttpError.js'

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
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
