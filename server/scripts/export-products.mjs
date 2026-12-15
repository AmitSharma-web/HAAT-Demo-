import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { products } from '../../src/components/products.js'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(here, '../src/seed')

const featuresByCategory = {
  Fashion: [
    'Breathable, skin-friendly fabric',
    'Relaxed, easy-to-style fit',
    'Machine washable',
    'Made in small batches',
  ],
  Home: [
    'Hand-finished details',
    'Made with durable, natural materials',
    'Wipe clean with a soft cloth',
    'Small-batch production',
  ],
  Tech: [
    'USB-C fast charging',
    '12-month warranty',
    'Designed for everyday carry',
    'Works with iOS and Android',
  ],
  Beauty: [
    'Vegan and cruelty-free',
    'Dermatologist tested',
    'Free from parabens and sulfates',
    'Made with naturally derived ingredients',
  ],
}

const rows = products.map((product) => ({
  productId: product.id,
  name: product.name,
  slug: `${product.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${product.id}`,
  category: product.category,
  description: product.description,
  price: product.price,
  mrp: Math.round(product.price * 1.18 * 100) / 100,
  badge: product.badge || '',
  image: product.image,
  images: [product.image],
  stock: 4 + ((product.id * 7) % 36),
  rating: Math.round((4 + ((product.id * 13) % 10) / 10) * 10) / 10,
  reviewsCount: 14 + ((product.id * 37) % 360),
  features: featuresByCategory[product.category] ?? [],
}))

await mkdir(outDir, { recursive: true })
await writeFile(
  resolve(outDir, 'products.json'),
  `${JSON.stringify(rows, null, 2)}\n`,
  'utf8',
)

console.log(`Wrote ${rows.length} products to src/seed/products.json`)
