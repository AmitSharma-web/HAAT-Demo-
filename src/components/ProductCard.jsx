import { memo, useEffect, useRef, useState } from 'react'
import QuantityControl from './QuantityControl.jsx'

function ProductCard({ product, quantity, isFavorite, onToggleFavorite, onAddToCart, onUpdateQuantity, onOpen, revealDelay = 0, priority = false }) {
  const [justAdded, setJustAdded] = useState(false)
  const resetAddedTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(resetAddedTimer.current), [])

  const addProduct = () => {
    onAddToCart(product.id)
    setJustAdded(true)
    window.clearTimeout(resetAddedTimer.current)
    resetAddedTimer.current = window.setTimeout(() => setJustAdded(false), 1500)
  }

  return (
    <article className="group min-w-0 reveal-on-scroll" style={{ '--reveal-delay': `${revealDelay}ms` }}>
      <div className="product-image relative aspect-[4/4.6] overflow-hidden rounded-[1.5rem] bg-[var(--surface-2)] ring-hairline">
        <img
          src={product.image}
          alt={product.name}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover"
        />
        {onOpen && (
          <button
            type="button"
            onClick={() => onOpen(product.id)}
            aria-label={`View ${product.name}`}
            className="absolute inset-0 z-0 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--accent)]"
          />
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-[var(--surface)]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text)] backdrop-blur sm:text-[11px]">
            {product.badge}
          </span>
        )}
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
          aria-pressed={isFavorite}
          className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)]/85 text-xl backdrop-blur transition hover:scale-105 ${
            isFavorite ? 'text-[var(--sale)]' : 'text-[var(--text)]'
          }`}
        >
          {isFavorite ? '♥' : '♡'}
        </button>
        <div className="absolute bottom-3 left-3 right-3 z-10 sm:translate-y-2 sm:opacity-0 sm:transition-all sm:duration-300 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          {quantity > 0 ? (
            <div className="flex items-center gap-2">
              <QuantityControl
                quantity={quantity}
                productName={product.name}
                onDecrease={() => onUpdateQuantity(product.id, quantity - 1)}
                onIncrease={() => onUpdateQuantity(product.id, quantity + 1)}
                className={`flex-1 ${justAdded ? 'cart-control-added' : ''}`}
              />
              <button
                type="button"
                onClick={() => onUpdateQuantity(product.id, 0)}
                aria-label={`Remove ${product.name} from bag`}
                title="Remove from bag"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)]/95 text-lg text-[var(--sale)] shadow-soft backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--sale)] hover:text-white active:scale-95"
              >
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                  <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0-1 13H8L7 7m3 4v6m4-6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={addProduct}
              className="w-full rounded-full bg-[var(--surface)]/95 py-3 text-xs font-semibold text-[var(--text)] shadow-soft backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--btn)] hover:text-[var(--btn-text)] active:scale-[0.98]"
            >
              Add to bag <span aria-hidden="true">+</span>
            </button>
          )}
        </div>
      </div>
      <div className="flex items-start justify-between gap-2 pt-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">{product.category}</p>
          <h3 className="mt-1.5 truncate text-sm font-medium text-[var(--text)] sm:text-[15px]">
            <button
              type="button"
              onClick={() => onOpen?.(product.id)}
              className="max-w-full truncate text-left transition hover:text-[var(--accent)]"
            >
              {product.name}
            </button>
          </h3>
          <p className="mt-1 truncate text-xs text-[var(--muted)]">{product.description}</p>
        </div>
        <p className="shrink-0 pt-4 font-serif text-base font-medium text-[var(--text)]">${product.price.toFixed(2)}</p>
      </div>
    </article>
  )
}

export default memo(ProductCard)
