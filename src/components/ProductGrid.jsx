import Icon from './Icon.jsx'
import ProductCard from './ProductCard.jsx'

function ProductGrid({ products, quantities, favorites, onToggleFavorite, onAddToCart, onUpdateQuantity, onOpen, onViewAll }) {
  return (
    <section id="products" className="mx-auto max-w-7xl scroll-mt-32 px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="reveal-on-scroll mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-[var(--text)] sm:text-4xl">Today’s good finds</h2>
        </div>
        {onViewAll ? (
          <button type="button" onClick={onViewAll} className="group shrink-0 pb-1 text-sm font-semibold text-[var(--accent)] hover:underline">
            See all finds <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        ) : (
          <span className="pb-1 text-sm text-[var(--muted)]">{products.length} {products.length === 1 ? 'find' : 'finds'}</span>
        )}
      </div>
      {products.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              revealDelay={(index % 4) * 60}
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
        <div className="card px-6 py-16 text-center">
          <Icon name="search" className="mx-auto h-9 w-9 text-[var(--accent)]" />
          <h3 className="mt-3 font-display text-2xl font-bold text-[var(--text)]">No finds just yet</h3>
          <p className="mt-2 text-sm text-[var(--muted)]">Try another search or browse all categories.</p>
        </div>
      )}
    </section>
  )
}

export default ProductGrid
