import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import { env } from './config/env.js'
import authRoutes from './routes/auth.js'
import productRoutes from './routes/products.js'
import { notFound, errorHandler } from './middleware/error.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.clientUrls.includes(origin)) return callback(null, true)
        return callback(new Error('Origin not allowed by CORS'))
      },
      credentials: true,
    }),
  )

  app.use(compression())
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())
  app.use(morgan(env.isProduction ? 'combined' : 'dev'))

  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 600,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { message: 'Too many requests. Please slow down.' },
    }),
  )

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'haat-api', time: new Date().toISOString() })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/products', productRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}
