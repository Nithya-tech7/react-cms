import type { RequestHandler } from 'express'
import type { ZodType } from 'zod'

// Checks req.body against a Zod schema. On success, req.body is replaced
// with the parsed (cleaned) data. On failure, the ZodError goes to errorHandler.
export function validate(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    req.body = schema.parse(req.body)
    next()
  }
}