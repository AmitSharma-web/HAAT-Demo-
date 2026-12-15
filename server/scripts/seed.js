import 'dotenv/config'
import mongoose from 'mongoose'
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { env } from '../src/config/env.js'
import { Product } from '../src/models/Product.js'
import { cache, connectRedis, disconnectRedis } from '../src/db/redis.js'

const here = dirname(fileURLToPath(import.meta.url))
const fresh = process.argv.includes('--fresh')

async function main() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is missing. Copy server/.env.example to server/.env first.')
  }

  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 10000 })
  console.log('[seed] connected to MongoDB')

  await connectRedis(env.redisUrl)

  const products = JSON.parse(
    await readFile(resolve(here, '../src/seed/products.json'), 'utf8'),
  )

  if (fresh) {
    await Product.deleteMany({})
    console.log('[seed] cleared existing products')
  }

  const operations = products.map((product) => ({
    updateOne: {
      filter: { productId: product.productId },
      update: { $set: product },
      upsert: true,
    },
  }))

  const result = await Product.bulkWrite(operations)
  await Product.deleteMany({
    productId: { $nin: products.map((product) => product.productId) },
  })

  await cache.invalidate('products:*')
  await cache.invalidate('product:*')

  console.log(
    `[seed] upserted ${result.upsertedCount}, updated ${result.modifiedCount}, total ${await Product.countDocuments()}`,
  )

  await disconnectRedis()
  await mongoose.disconnect()
}

main().catch(async (error) => {
  console.error('[seed] failed:', error.message)
  try {
    await disconnectRedis()
    await mongoose.disconnect()
  } catch {
    /* ignore */
  }
  process.exit(1)
})
