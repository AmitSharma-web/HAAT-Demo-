import { useEffect, useMemo, useRef, useState } from 'react'
import ProductCard from '../components/ProductCard.jsx'
import QuantityControl from '../components/QuantityControl.jsx'
import { api } from '../lib/api.js'

const VIEWS = [
  { id: 'front', label: 'Front view', position: 'center 35%' },
  { id: 'detail', label: 'Detail view', position: 'center 12%' },
  { id: 'texture', label: 'Texture view', position: 'center 80%' },
]

const CARE_BY_CATEGORY = {
  Fashion: 'Wash cold with similar colours. Line dry in shade. Warm iron if needed.',
  Home: 'Wipe with a soft, damp cloth. Avoid harsh abrasives and prolonged direct sunlight.',
  Tech: 'Keep dry and store in the included pouch. Use the supplied cable for charging.',
  Beauty: 'Store in a cool, dry place away from direct sunlight. Patch test before first use.',
}

function Stars({ rating, count }) {
  const rounded = Math.round(rating)

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-0.5 text-base text-[var(--type-accent)]" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rounded ? '' : 'opacity-25'}>
            ★
          </span>
        ))}
      </span>
      <span className="text-xs text-[var(--muted)]">
        {rating.toFixed(1)} · {count} reviews
      </span>
    </div>
  )
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="border-b border-[var(--border)]">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[var(--text)]"
      >
        {title}
        <span
          aria-hidden="true"
          className={`text-lg leading-none text-[var(--muted)] transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
        >
          +
        </span>
      </button>
      {open && <div className="pb-4 text-sm leading-6 text-[var(--muted)]">{children}</div>}
    </div>
  )
}

function ProductPage({
  productId,
  products,
  quantities,
  favorites,
  onToggleFavorite,
  onAddToCart,
  onUpdateQuantity,
  onNavigate,
}) {
  const localProduct = useMemo(
    () => products.find((entry) => entry.id === productId) ?? null,
    [products, productId],
  )
  const [remoteProduct, setRemoteProduct] = useState(null)
  const [error, setError] = useState('')
  const product = remoteProduct ?? localProduct
  const loading = Boolean(productId) && !product && !error
  const [view, setView] = useState('front')
  const [added, setAdded] = useState(false)
  const addedTimer = useRef(null)

  useEffect(() => () => window.clearTimeout(addedTimer.current), [])

  useEffect(() => {
    if (!productId) return undefined

    const controller = new AbortController()
    let active = true

    api
      .product(productId, controller.signal)
      .then(({ product: fetched }) => {
        if (active) {
          setRemoteProduct(fetched)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active && requestError.name !== 'AbortError') setError(requestError.message)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [productId])

  const related = useMemo(() => {
    if (!product) return []
    const same = products.filter(
      (entry) => entry.category === product.category && entry.id !== product.id,
    )
    const rest = products.filter(
      (entry) => entry.category !== product.category && entry.id !== product.id,
    )
    return [...same, ...rest].slice(0, 4)
  }, [products, product])

  if (loading && !product) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/4.4] animate-pulse rounded-[2rem] bg-[var(--surface-2)]" />
          <div className="space-y-4">
            <div className="h-4 w-24 animate-pulse rounded-full bg-[var(--surface-2)]" />
            <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
            <div className="h-5 w-40 animate-pulse rounded-full bg-[var(--surface-2)]" />
            <div className="h-24 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
            <div className="h-12 w-56 animate-pulse rounded-full bg-[var(--surface-2)]" />
          </div>
        </div>
      </section>
    )
  }

  if (!product) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-20 text-center sm:px-8">
        <p className="text-4xl text-[var(--sale)]" aria-hidden="true">
          ✳
        </p>
        <h1 className="mt-4 font-serif text-4xl font-medium text-[var(--text)]">
          We couldn’t find that find.
        </h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          {error || 'It may have sold out or moved. Try browsing the shop instead.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="mt-7 rounded-full bg-[var(--btn)] px-7 py-3.5 text-sm font-semibold text-[var(--btn-text)] shadow-soft transition hover:-translate-y-0.5 hover:bg-[var(--btn-hover)]"
        >
          Back to the shop
        </button>
      </section>
    )
  }

  const price = Number(product.price) || 0
  const mrp = Number(product.mrp) || Math.round(price * 1.18 * 100) / 100
  const discount = mrp > price ? Math.round((1 - price / mrp) * 100) : 0
  const rating = Number(product.rating) || 4.6
  const reviewsCount = Number(product.reviewsCount) || 24
  const stock = Number.isFinite(Number(product.stock)) ? Number(product.stock) : 12
  const quantity = quantities.get(product.id) ?? 0
  const isFavorite = favorites.includes(product.id)
  const features =
    product.features?.length > 0
      ? product.features
      : ['Thoughtfully made', 'Small-batch production', 'Quality checked', 'Lovingly packed']
  const activeView = VIEWS.find((entry) => entry.id === view) ?? VIEWS[0]

  const addToBag = () => {
    onAddToCart(product.id)
    setAdded(true)
    window.clearTimeout(addedTimer.current)
    addedTimer.current = window.setTimeout(() => setAdded(false), 1500)
  }

  const buyNow = () => {
    onAddToCart(product.id)
    onNavigate('cart')
  }

  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 pt-8 sm:px-8 sm:pt-12 lg:pb-14">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
        <button type="button" onClick={() => onNavigate('home')} className="transition hover:text-[var(--accent)]">
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button type="button" onClick={() => onNavigate('shop')} className="transition hover:text-[var(--accent)]">
          Shop
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate('shop', product.category)}
          className="transition hover:text-[var(--accent)]"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="max-w-[16rem] truncate text-[var(--text)]">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="reveal-on-scroll">
          <div className="relative overflow-hidden rounded-[2rem] bg-[var(--surface-2)] ring-hairline">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-[4/4.4] w-full object-cover"
              style={{ objectPosition: activeView.position }}
            />
            {product.badge && (
              <span className="absolute left-4 top-4 rounded-full bg-[var(--surface)]/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text)] backdrop-blur">
                {product.badge}
              </span>
            )}
            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Add ${product.name} to favorites`}
              aria-pressed={isFavorite}
              className={`absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface)]/85 text-xl backdrop-blur transition hover:scale-105 ${
                isFavorite ? 'text-[var(--sale)]' : 'text-[var(--text)]'
              }`}
            >
              {isFavorite ? '♥' : '♡'}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {VIEWS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setView(entry.id)}
                aria-pressed={view === entry.id}
                aria-label={entry.label}
                className={`overflow-hidden rounded-2xl bg-[var(--surface-2)] transition ${
                  view === entry.id
                    ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]'
                    : 'ring-hairline hover:opacity-80'
                }`}
              >
                <img
                  src={product.image}
                  alt=""
                  className="aspect-square w-full object-cover"
                  style={{ objectPosition: entry.position }}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="reveal-on-scroll">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
            {product.category}
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.02] tracking-[-0.02em] text-[var(--heading-ink)] sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-3">
            <Stars rating={rating} count={reviewsCount} />
          </div>

          <p className="mt-4 text-sm leading-6 text-[var(--muted)] sm:text-base">{product.description}</p>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <p className="font-serif text-3xl font-medium text-[var(--text)]">${price.toFixed(2)}</p>
            {discount > 0 && (
              <>
                <p className="text-sm text-[var(--muted)] line-through">${mrp.toFixed(2)}</p>
                <span className="rounded-full bg-[color-mix(in_srgb,var(--sale)_12%,transparent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--sale)]">
                  {discount}% off
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">Inclusive of all taxes</p>

          <p className="mt-4 flex items-center gap-2 text-xs font-medium text-[var(--success)]">
            <span className="h-2 w-2 rounded-full bg-[var(--success)]" aria-hidden="true" />
            In stock · {stock} left
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            {quantity > 0 ? (
              <QuantityControl
                quantity={quantity}
                productName={product.name}
                onDecrease={() => onUpdateQuantity(product.id, quantity - 1)}
                onIncrease={() => onUpdateQuantity(product.id, quantity + 1)}
                className="w-full sm:w-44"
              />
            ) : (
              <button
                type="button"
                onClick={addToBag}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-6 py-3.5 text-sm font-semibold text-[var(--btn-text)] shadow-soft transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--btn-hover)] hover:shadow-lift active:translate-y-0"
              >
                {added ? 'Added to bag ✓' : 'Add to bag +'}
              </button>
            )}

            <button
              type="button"
              onClick={buyNow}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 py-3.5 text-sm font-semibold text-[var(--text)] transition duration-300 hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:shadow-soft"
            >
              Buy now <span aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(product.id)}
              aria-pressed={isFavorite}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--border)] px-4 py-3.5 text-sm font-medium text-[var(--muted)] transition hover:border-[var(--sale)]/40 hover:text-[var(--sale)]"
            >
              {isFavorite ? '♥ Saved' : '♡ Save'}
            </button>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-4">
              <p className="text-sm font-semibold text-[var(--text)]">Free delivery over $75</p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Ships in 2–4 working days.</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-4">
              <p className="text-sm font-semibold text-[var(--text)]">Easy 14-day returns</p>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">Changed your mind? Send it back.</p>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
              Why you’ll love it
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm leading-6 text-[var(--muted)]">
                  <span className="mt-0.5 text-[var(--type-accent)]" aria-hidden="true">
                    ✓
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <Accordion title="Details & materials" defaultOpen>
              <p>{product.description}.</p>
              <p className="mt-2">
                {product.category === 'Fashion'
                  ? 'Cut for an easy, everyday fit. Sizes run true.'
                  : product.category === 'Home'
                    ? 'Made in small batches, so each piece has its own small character.'
                    : product.category === 'Tech'
                      ? 'Tested for everyday use and backed by a 12-month warranty.'
                      : 'Made with naturally derived ingredients and no unnecessary extras.'}
              </p>
            </Accordion>
            <Accordion title="Delivery & returns">
              <p>
                Orders ship within 2–4 working days. Free delivery on orders over $75. Returns are
                accepted within 14 days of delivery in original condition.
              </p>
            </Accordion>
            <Accordion title="Care guide">
              <p>{CARE_BY_CATEGORY[product.category] ?? 'Handle with a little care and it will last longer.'}</p>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                You may also like
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[var(--text)] sm:text-4xl">
                More from {product.category}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('shop', product.category)}
              className="group pb-1 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
            >
              See all{' '}
              <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
            {related.map((entry, index) => (
              <ProductCard
                key={entry.id}
                product={entry}
                revealDelay={index * 40}
                quantity={quantities.get(entry.id) ?? 0}
                isFavorite={favorites.includes(entry.id)}
                onToggleFavorite={onToggleFavorite}
                onAddToCart={onAddToCart}
                onUpdateQuantity={onUpdateQuantity}
                onOpen={(id) => onNavigate('product', null, { id })}
              />
            ))}
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]">
              {product.category}
            </p>
            <p className="truncate text-sm font-medium text-[var(--text)]">{product.name}</p>
          </div>
          <p className="font-serif text-lg font-medium text-[var(--text)]">${price.toFixed(2)}</p>
          {quantity > 0 ? (
            <QuantityControl
              quantity={quantity}
              productName={product.name}
              onDecrease={() => onUpdateQuantity(product.id, quantity - 1)}
              onIncrease={() => onUpdateQuantity(product.id, quantity + 1)}
              className="w-32 shrink-0"
            />
          ) : (
            <button
              type="button"
              onClick={addToBag}
              className="shrink-0 rounded-full bg-[var(--btn)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-text)]"
            >
              {added ? 'Added ✓' : 'Add to bag'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export default ProductPage
