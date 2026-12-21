import Icon from './Icon.jsx'
import Typewriter from './Typewriter.jsx'

const TYPED_WORDS = ['good.', 'shoes.', 'jackets.', 'watches.', 'perfumes.', 'beauty.', 'gifts.']

function StallItem({ product, onOpen, delay, className = '' }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(product.id)}
      style={{ '--delay': `${delay}ms` }}
      className={`pop-in group relative min-h-0 overflow-hidden rounded-2xl border border-white/10 bg-[var(--feature-2)] text-left ${className}`}
    >
      <img
        src={product.image}
        alt=""
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent"
      />
      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#141413]/80 px-3.5 py-2 text-xs font-medium text-[#f3f1eb] backdrop-blur-md">
        <span className="truncate">{product.name}</span>
        <span className="shrink-0 font-semibold text-[#d6b88d]">${product.price.toFixed(0)}</span>
      </span>
    </button>
  )
}

function Hero({ products, onShop, onOpen }) {
  const [main, ...rest] = products

  return (
    <section id="home" className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 sm:pt-8">
      <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--feature)] text-[#f3f1eb] shadow-lift">
        <div className="grid items-center gap-10 px-6 py-10 sm:px-12 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-16">
          <div className="hero-copy">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d6b88d]">
              Curated marketplace
            </p>
            <h1 className="mt-4 font-display text-[clamp(3.2rem,6.6vw,5.5rem)] font-normal leading-[0.94] tracking-[-0.02em]">
              <span className="block">Find your</span>
              <span className="block">kind of</span>
              <span className="typewriter-line mt-1 block italic">
                <Typewriter
                  words={TYPED_WORDS}
                  textClassName="text-[#d6b88d]"
                  caretClassName="bg-[#d6b88d]"
                />
              </span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-white/75 sm:text-lg">
              Thoughtful little finds, crafted by independent makers. Wander the edit and bring home what lasts.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onShop}
                className="btn bg-[#f3f1eb] px-7 py-3.5 text-[#141413] hover:bg-[#e5e1d8]"
              >
                Shop the collection <Icon name="arrow" className="icon-nudge" />
              </button>
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-white/60">
                Free delivery over $75
              </span>
            </div>
          </div>

          {main && (
            <div className="grid h-[340px] grid-cols-[1.35fr_1fr] grid-rows-2 gap-3 sm:h-[460px] sm:gap-4">
              <StallItem product={main} onOpen={onOpen} delay={160} className="row-span-2" />
              {rest.slice(0, 2).map((product, index) => (
                <StallItem key={product.id} product={product} onOpen={onOpen} delay={280 + index * 100} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Hero
