import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required. Please sign in.')
  }

  const token = authHeader.slice(7).trim()
  if (!token) {
    throw new ApiError(401, 'Invalid authentication token.')
  }

  let decoded
  try {
    decoded = jwt.verify(token, env.jwtSecret)
  } catch {
    throw new ApiError(401, 'Session expired or invalid token. Please sign in again.')
  }

  const user = await User.findById(decoded.sub)
  if (!user) {
    throw new ApiError(401, 'Account associated with this token no longer exists.')
  }

  req.user = user
  next()
})

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    throw new ApiError(403, 'Admin privileges are required for this action.')
  }
  next()
}

