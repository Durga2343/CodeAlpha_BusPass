import { ApiError } from '../utils/ApiError.js'

export function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body)
    if (!parsed.success) {
      const issues = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      const firstMsg = issues[0]?.message || 'Validation failed.'
      return next(new ApiError(400, firstMsg, issues))
    }
    req.body = parsed.data
    return next()
  }
}

