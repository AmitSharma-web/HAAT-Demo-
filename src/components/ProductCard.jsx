import { memo } from 'react'
import Icon from './Icon.jsx'
import QuantityControl from './QuantityControl.jsx'

function ProductCard({ product, quantity, isFavorite, onToggleFavorite, onAddToCart, onUpdateQuantity, onOpen, revealDelay = 0, priority = false }) {
  return (
    <div className="reveal-on-scroll min-w-0" style={{ '--reveal-delay': `${revealDelay}ms` }}>
      <article className="card card-lift group flex h-full flex-col p-2 sm:p-2.5">
        <div className="product-image relative aspect-[4/4.3] overflow-hidden rounded-[0.95rem] bg-[var(--surface-2)]">
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover"
          />
          {/* The product name below is the accessible link; this only widens the click area. */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onOpen?.(product.id)}
            className="absolute inset-0 z-0"
          />
          {product.badge && (
            <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-full border border-[var(--border)] bg-[var(--surface)]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--text)] backdrop-blur-md">
              {product.badge}
            </span>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(product.id)}
            aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
            aria-pressed={isFavorite}
            className={`absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md transition-transform duration-200 hover:scale-110 active:scale-90 ${
              isFavorite ? 'text-[var(--sale)]' : 'text-[var(--text)]'
            }`}
          >
            <span key={String(isFavorite)} className={isFavorite ? 'cart-count-pop' : ''}>
              <Icon name="heart" filled={isFavorite} />
            </span>
          </button>
        </div>

        <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
            {product.category}
          </p>
          <h3 className="mt-1 text-[15px] font-semibold leading-snug text-[var(--text)]">
            <button
              type="button"
              onClick={() => onOpen?.(product.id)}
              className="line-clamp-2 text-left transition-colors hover:text-[var(--accent)]"
            >
              {product.name}
            </button>
          </h3>
          <p className="mt-1 truncate text-xs text-[var(--muted)]">{product.description}</p>

          <div className="mt-auto flex min-h-[44px] items-center justify-between gap-2 pt-4">
            <p className="text-base font-semibold tabular-nums text-[var(--text)]">
              ${product.price.toFixed(2)}
            </p>
            {quantity > 0 ? (
              <QuantityControl
                quantity={quantity}
                productName={product.name}
                onDecrease={() => onUpdateQuantity(product.id, quantity - 1)}
                onIncrease={() => onUpdateQuantity(product.id, quantity + 1)}
                className="cart-control-added shrink-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => onAddToCart(product.id)}
                aria-label={`Add ${product.name} to bag`}
                className="btn btn-primary shrink-0 gap-1.5 px-4 py-2 text-xs transition-transform duration-150 active:scale-95"
              >
                <Icon name="plus" /> Add
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  )
}

export default memo(ProductCard)
