import { Router } from 'express'
import { Product } from '../models/Product.js'
import { cache } from '../db/redis.js'
import { asyncHandler } from '../middleware/asyncHandler.js'

const router = Router()

const SORTS = {
  featured: { productId: 1 },
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1, reviewsCount: -1 },
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = String(req.query.search || '').trim().slice(0, 80)
    const category = String(req.query.category || 'All')
    const sort = SORTS[req.query.sort] ? String(req.query.sort) : 'featured'
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
    const limit = Math.min(200, Math.max(1, Number.parseInt(req.query.limit, 10) || 24))

    const cacheKey = `products:list:${category}:${sort}:${page}:${limit}:${search.toLowerCase()}`
    const cached = await cache.get(cacheKey)
    if (cached) return res.json({ ...cached, source: 'cache' })

    const filter = {}
    if (category !== 'All') filter.category = category
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i')
      filter.$or = [{ name: rx }, { description: rx }, { category: rx }]
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(SORTS[sort])
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ])

    const payload = {
      products,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      limit,
      source: 'db',
    }

    await cache.set(cacheKey, payload, 60)
    res.json(payload)
  }),
)

router.get(
  '/:idOrSlug/related',
  asyncHandler(async (req, res) => {
    const { idOrSlug } = req.params
    const cacheKey = `product:related:${idOrSlug}`
    const cached = await cache.get(cacheKey)
    if (cached) return res.json({ products: cached, source: 'cache' })

    const query = /^\d+$/.test(idOrSlug)
      ? { productId: Number(idOrSlug) }
      : { slug: idOrSlug }

    const product = await Product.findOne(query)
    if (!product) return res.status(404).json({ message: 'We could not find that product.' })

    const products = await Product.find({
      category: product.category,
      productId: { $ne: product.productId },
    })
      .sort({ rating: -1 })
      .limit(4)

    await cache.set(cacheKey, products, 300)
    res.json({ products, source: 'db' })
  }),
)

router.get(
  '/:idOrSlug',
  asyncHandler(async (req, res) => {
    const { idOrSlug } = req.params
    const cacheKey = `product:${idOrSlug}`
    const cached = await cache.get(cacheKey)
    if (cached) return res.json({ product: cached, source: 'cache' })

    const query = /^\d+$/.test(idOrSlug)
      ? { productId: Number(idOrSlug) }
      : { slug: idOrSlug }

    const product = await Product.findOne(query)
    if (!product) return res.status(404).json({ message: 'We could not find that product.' })

    const json = product.toJSON()
    await cache.set(cacheKey, json, 300)
    res.json({ product: json, source: 'db' })
  }),
)

export default router
