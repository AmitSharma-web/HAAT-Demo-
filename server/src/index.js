import { createApp } from './app.js'
import { env } from './config/env.js'
import { connectMongo, disconnectMongo } from './db/mongo.js'
import { connectRedis, disconnectRedis } from './db/redis.js'

const app = createApp()

async function main() {
  if (env.jwtSecret === 'dev-only-secret-change-me') {
    if (env.isProduction) {
      throw new Error('Set a strong JWT_SECRET before running in production.')
    }
    console.warn('[auth] Using the development JWT secret. Set JWT_SECRET in server/.env.')
  }

  await connectMongo(env.mongoUri)
  await connectRedis(env.redisUrl)

  const server = app.listen(env.port, () => {
    console.log(`[api] listening on http://localhost:${env.port}`)
  })

  const shutdown = (signal) => {
    console.log(`\n[api] ${signal} received, shutting down...`)
    server.close(async () => {
      await disconnectRedis()
      await disconnectMongo()
      process.exit(0)
    })
    setTimeout(() => process.exit(1), 8000).unref()
  }

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
}

main().catch((error) => {
  console.error('[api] failed to start:', error.message)
  process.exit(1)
})
