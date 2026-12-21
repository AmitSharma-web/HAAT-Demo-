import { useEffect, useState } from 'react'
import { products as localProducts } from '../components/products.js'
import { api } from '../lib/api.js'

/**
 * Products come from MySQL through the API. If the API is not running (or
 * has not been seeded yet) the local catalog is used so the storefront still
 * works — the UI then reports `source: 'local'`.
 */
export default function useProducts() {
  const [products, setProducts] = useState(localProducts)
  const [source, setSource] = useState('local')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    api
      .products({ limit: 200 }, controller.signal)
      .then((data) => {
        if (!active) return
        if (Array.isArray(data?.products) && data.products.length) {
          setProducts(
            data.products.map((item) => ({
              ...item,
              id: Number(item.id ?? item.productId),
            })),
          )
          setSource(data.source === 'cache' ? 'cache' : 'api')
        }
      })
      .catch(() => {
        /* keep the local catalog */
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  return { products, source, loading }
}
