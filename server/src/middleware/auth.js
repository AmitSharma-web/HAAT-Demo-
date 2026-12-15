import { User } from '../models/User.js'
import { verifyToken } from '../utils/token.js'
import { env } from '../config/env.js'

function readToken(req) {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7)
  return req.cookies?.[env.cookieName] || null
}

export async function optionalAuth(req, _res, next) {
  const token = readToken(req)
  if (!token) return next()

  try {
    const payload = verifyToken(token)
    const user = await User.findById(payload.sub)
    if (user && user.tokenVersion === payload.tv) req.user = user
  } catch {
    /* anonymous request */
  }
  next()
}

export async function requireAuth(req, res, next) {
  const token = readToken(req)
  if (!token) return res.status(401).json({ message: 'Please sign in to continue.' })

  try {
    const payload = verifyToken(token)
    const user = await User.findById(payload.sub)
    if (!user || user.tokenVersion !== payload.tv) {
      return res.status(401).json({ message: 'Your session expired. Please sign in again.' })
    }
    req.user = user
    next()
  } catch {
    return res.status(401).json({ message: 'Your session expired. Please sign in again.' })
  }
}
