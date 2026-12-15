import Typewriter from './Typewriter.jsx'
import SocialLinks from './SocialLinks.jsx'

const TYPED_WORDS = ['good.', 'shoes.', 'jackets.', 'watches.', 'perfumes.', 'beauty.', 'gifts.']

function Hero({ onShop }) {
  return (
    <section id="home" className="mx-auto max-w-7xl px-5 pt-6 sm:px-8 sm:pt-10">
      <div className="hero-panel relative isolate min-h-[560px] overflow-hidden rounded-[2.5rem] bg-[var(--surface-2)] shadow-lift sm:min-h-[680px]">
        <img
          className="hero-image absolute inset-0 -z-10 h-full w-full object-cover object-center"
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85"
          alt=""
        />
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(to right, rgba(var(--hero-veil), 0.95), rgba(var(--hero-veil), 0.72) 45%, transparent)',
          }}
        />
        <div className="hero-copy flex min-h-[560px] max-w-2xl flex-col justify-center px-7 py-16 sm:min-h-[680px] sm:px-16">
          <span className="mb-7 inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)] backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--sale)]" />
            The good things edit
          </span>
          <h1 className="text-balance max-w-2xl font-serif text-[clamp(2.75rem,7.5vw,6rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[var(--heading-ink)]">
            <span className="block">Find your</span>
            <span className="block">kind of</span>
            <span className="typewriter-line mt-1 block">
              <Typewriter
                words={TYPED_WORDS}
                textClassName="type-ink"
                caretClassName="bg-[var(--type-accent)]"
              />
            </span>
          </h1>
          <p className="mt-7 max-w-md text-base leading-7 text-[var(--muted)] sm:text-lg">
            Thoughtful little finds, made by good people. Meet the pieces you’ll
            want to keep close.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#products"
              onClick={(event) => {
                event.preventDefault()
                onShop()
              }}
              className="group inline-flex w-fit items-center gap-3 rounded-full bg-[var(--btn)] px-8 py-4 text-sm font-semibold text-[var(--btn-text)] shadow-soft transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--btn-hover)] hover:shadow-lift active:translate-y-0"
            >
              Shop the collection <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
            </a>
            <SocialLinks tone="light" />
          </div>
          <div className="mt-10 flex items-center gap-3 text-xs font-medium text-[var(--muted)]">
            <span className="flex -space-x-2">
              {['#cf8d6e', '#a8b99a', '#e7c89b'].map((color) => (
                <span
                  key={color}
                  className="h-7 w-7 rounded-full border-2 border-[var(--surface)]"
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
            Loved by curious shoppers everywhere
          </div>
        </div>
        <span className="absolute bottom-7 right-8 hidden rounded-full border border-[var(--border)] bg-[var(--surface)]/40 px-4 py-2 text-xs font-medium text-[var(--text)] backdrop-blur sm:block">
          Good things, thoughtfully found
        </span>
      </div>
    </section>
  )
}

export default Hero