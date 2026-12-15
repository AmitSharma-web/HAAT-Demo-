import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

export function signToken(user, expiresIn = env.jwtExpires) {
  return jwt.sign(
    { sub: user._id.toString(), tv: user.tokenVersion ?? 0 },
    env.jwtSecret,
    { expiresIn },
  )
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret)
}
