import ProductCard from './ProductCard.jsx'

function ProductGrid({ products, quantities, favorites, onToggleFavorite, onAddToCart, onUpdateQuantity, onOpen, onViewAll }) {
  return (
    <section id="products" className="mx-auto max-w-7xl scroll-mt-32 px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="reveal-on-scroll mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">Picked for you</p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[var(--text)] sm:text-4xl">Today’s good finds</h2>
        </div>
        {onViewAll ? (
          <button type="button" onClick={onViewAll} className="group pb-1 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]">
            See all finds <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        ) : (
          <span className="pb-1 text-sm text-[var(--muted)]">{products.length} lovely finds</span>
        )}
      </div>
      {products.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              revealDelay={index * 30}
              priority={index < 8}
              quantity={quantities.get(product.id) ?? 0}
              isFavorite={favorites.includes(product.id)}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
              onUpdateQuantity={onUpdateQuantity}
              onOpen={onOpen}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/60 px-6 py-16 text-center">
          <p className="text-3xl text-[var(--accent)]">⌕</p>
          <h3 className="mt-3 font-serif text-2xl font-medium text-[var(--text)]">No finds just yet</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">Try another search or browse all categories.</p>
        </div>
      )}
    </section>
  )
}

export default ProductGrid
