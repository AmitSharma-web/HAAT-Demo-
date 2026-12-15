import { createClient } from 'redis'

let client = null
let warned = false

export async function connectRedis(url) {
  if (!url) {
    console.warn('[redis] REDIS_URL not set — product caching disabled')
    return null
  }

  client = createClient({ url })
  client.on('error', (error) => {
    if (!warned) {
      warned = true
      console.warn('[redis] unavailable, continuing without cache:', error.message)
    }
  })

  try {
    await client.connect()
    console.log('[redis] connected')
    return client
  } catch (error) {
    console.warn('[redis] connection failed, continuing without cache:', error.message)
    client = null
    return null
  }
}

export const cache = {
  async get(key) {
    if (!client?.isReady) return null
    try {
      const raw = await client.get(key)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  async set(key, value, ttlSeconds = 60) {
    if (!client?.isReady) return
    try {
      await client.set(key, JSON.stringify(value), { EX: ttlSeconds })
    } catch {
      /* cache is best-effort */
    }
  },

  async invalidate(pattern) {
    if (!client?.isReady) return
    try {
      for await (const key of client.scanIterator({ MATCH: pattern, COUNT: 100 })) {
        await client.del(key)
      }
    } catch {
      /* cache is best-effort */
    }
  },
}

export async function disconnectRedis() {
  if (client?.isOpen) {
    try {
      await client.quit()
    } catch {
      /* ignore */
    }
  }
  client = null
}
