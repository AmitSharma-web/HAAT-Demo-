import { useCallback, useEffect, useMemo, useState } from 'react'

const CART_STORAGE_KEY = 'haat-cart'

function readCart() {
  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!stored) return []

    const value = JSON.parse(stored)
    if (!Array.isArray(value)) return []

    const quantities = new Map()
    value.forEach((item) => {
      if (
        item &&
        Number.isInteger(item.id) &&
        item.id > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
      ) {
        quantities.set(item.id, (quantities.get(item.id) ?? 0) + item.quantity)
      }
    })

    return Array.from(quantities, ([id, quantity]) => ({ id, quantity }))
  } catch (error) {
    console.error('Unable to load the cart from local storage.', error)
    return []
  }
}

function useCart() {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch (error) {
      console.error('Unable to save the cart to local storage.', error)
    }
  }, [items])

  const quantities = useMemo(
    () => new Map(items.map((item) => [item.id, item.quantity])),
    [items],
  )

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  )

  const addItem = useCallback((productId) => {
    if (!Number.isInteger(productId) || productId <= 0) {
      console.error(`Cannot add invalid product ${productId} to the cart.`)
      return
    }

    setItems((currentItems) => {
      if (currentItems.some((item) => item.id === productId)) return currentItems
      return [...currentItems, { id: productId, quantity: 1 }]
    })
  }, [])

  const changeQuantity = useCallback((productId, nextQuantity) => {
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(nextQuantity)) {
      console.error('Cart quantity update requires a valid product and whole-number quantity.')
      return
    }

    setItems((currentItems) => {
      if (nextQuantity <= 0) {
        return currentItems.filter((item) => item.id !== productId)
      }

      const exists = currentItems.some((item) => item.id === productId)
      if (!exists) return [...currentItems, { id: productId, quantity: nextQuantity }]

      return currentItems.map((item) =>
        item.id === productId ? { ...item, quantity: nextQuantity } : item,
      )
    })
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  return { items, quantities, itemCount, addItem, changeQuantity, clearCart }
}

export default useCart
