import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal Server Error'
  let details = err.details || null

  if (err.name === 'CastError') {
    statusCode = 400
    message = `Invalid identifier format for ${err.path}.`
  } else if (err.name === 'ValidationError') {
    statusCode = 400
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ')
  } else if (err.code === 11000) {
    statusCode = 409
    const dupFields = Object.keys(err.keyPattern || {})
    message = dupFields.length
      ? `Duplicate value for ${dupFields.join(', ')}.`
      : 'Resource already exists.'
  }

  const payload = {
    success: false,
    message,
  }

  if (details) payload.details = details
  if (env.nodeEnv === 'development' && statusCode >= 500) {
    payload.stack = err.stack
  }

  res.status(statusCode).json(payload)
}

