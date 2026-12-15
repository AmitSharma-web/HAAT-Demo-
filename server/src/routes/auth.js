import { Router } from 'express'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import { z } from 'zod'
import rateLimit from 'express-rate-limit'
import { User } from '../models/User.js'
import { env } from '../config/env.js'
import { signToken } from '../utils/token.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler } from '../middleware/asyncHandler.js'
import { sendPasswordResetEmail } from '../utils/mailer.js'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
})

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.')

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(72, 'Password is too long.')
  .regex(/[a-z]/, 'Add a lowercase letter.')
  .regex(/[A-Z]/, 'Add an uppercase letter.')
  .regex(/[0-9]/, 'Add a number.')

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(60, 'Name is too long.'),
  email: emailSchema,
  password: passwordSchema,
})

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
  remember: z.boolean().optional().default(false),
})

const forgotSchema = z.object({ email: emailSchema })

const resetSchema = z.object({
  token: z.string().min(32, 'This reset link is invalid.'),
  password: passwordSchema,
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: passwordSchema,
})

const DAY = 24 * 60 * 60 * 1000

function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/',
    maxAge,
  }
}

function startSession(res, user, remember) {
  const maxAge = (remember ? 30 : 7) * DAY
  const token = signToken(user, remember ? env.jwtRememberExpires : env.jwtExpires)
  res.cookie(env.cookieName, token, cookieOptions(maxAge))
}

router.post(
  '/signup',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { name, email, password } = signupSchema.parse(req.body)

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({
        message: 'An account with that email already exists. Try signing in.',
      })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const user = await User.create({ name, email, passwordHash })
    startSession(res, user, true)

    res.status(201).json({ user: user.toSafeJSON(), message: 'Welcome to Haat!' })
  }),
)

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email, password, remember } = loginSchema.parse(req.body)

    const user = await User.findOne({ email }).select('+passwordHash')
    if (!user) {
      return res.status(401).json({ message: 'Email or password is incorrect.' })
    }

    const matches = await bcrypt.compare(password, user.passwordHash)
    if (!matches) {
      return res.status(401).json({ message: 'Email or password is incorrect.' })
    }

    startSession(res, user, remember)
    res.json({
      user: user.toSafeJSON(),
      message: `Welcome back, ${user.name.split(' ')[0]}!`,
    })
  }),
)

router.post('/logout', (req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/',
  })
  res.json({ message: 'Signed out.' })
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user.toSafeJSON() })
})

router.patch(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name } = z
      .object({ name: z.string().trim().min(2).max(60, 'Name is too long.') })
      .parse(req.body)

    req.user.name = name
    await req.user.save()
    res.json({ user: req.user.toSafeJSON(), message: 'Profile updated.' })
  }),
)

router.post(
  '/change-password',
  authLimiter,
  requireAuth,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body)

    const user = await User.findById(req.user._id).select('+passwordHash')
    const matches = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!matches) {
      return res.status(400).json({ message: 'Current password is incorrect.' })
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12)
    user.tokenVersion += 1
    await user.save()

    startSession(res, user, true)
    res.json({ message: 'Password changed. Other devices were signed out.' })
  }),
)

router.post(
  '/forgot-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { email } = forgotSchema.parse(req.body)
    const user = await User.findOne({ email })

    const generic = {
      message: 'If an account exists for that email, a reset link is on its way.',
    }
    if (!user) return res.json(generic)

    const token = crypto.randomBytes(32).toString('hex')
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex')
    user.resetTokenExpires = new Date(Date.now() + 15 * 60 * 1000)
    await user.save()

    const origin = req.get('origin')
    const baseUrl = origin && env.clientUrls.includes(origin) ? origin : env.clientUrl
    const resetUrl = `${baseUrl}/#/reset-password?token=${token}`
    let delivered = false
    try {
      const result = await sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
      })
      delivered = result.sent
    } catch (error) {
      console.error('[auth] reset email failed:', error.message)
    }

    const payload = { ...generic, delivered }
    if (!env.isProduction) payload.devResetUrl = resetUrl
    res.json(payload)
  }),
)

router.post(
  '/reset-password',
  authLimiter,
  asyncHandler(async (req, res) => {
    const { token, password } = resetSchema.parse(req.body)
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex')

    const user = await User.findOne({
      resetTokenHash,
      resetTokenExpires: { $gt: new Date() },
    }).select('+resetTokenHash +resetTokenExpires +passwordHash')

    if (!user) {
      return res.status(400).json({
        message: 'This reset link is invalid or has expired. Request a new one.',
      })
    }

    user.passwordHash = await bcrypt.hash(password, 12)
    user.tokenVersion += 1
    user.resetTokenHash = undefined
    user.resetTokenExpires = undefined
    await user.save()

    res.json({ message: 'Password updated. You can sign in now.' })
  }),
)

export default router
