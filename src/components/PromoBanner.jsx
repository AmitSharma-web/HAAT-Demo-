function PromoBanner({ onExplore }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="reveal-on-scroll relative flex flex-col justify-between gap-8 overflow-hidden rounded-[2.25rem] bg-[var(--btn)] px-7 py-10 text-[var(--btn-text)] shadow-lift sm:flex-row sm:items-center sm:px-14 sm:py-14">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--sale)]/20 blur-3xl" />
        <div className="relative max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--sale)]">Good things grow together</p>
          <h2 className="mt-3 text-balance font-serif text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">Meet the makers behind the finds.</h2>
          <p className="mt-3 max-w-md text-sm leading-6 opacity-70">
            Every piece has a person and a story behind it. Discover independent makers doing things a little differently.
          </p>
        </div>
        <a
          href="#categories"
          onClick={(event) => {
            event.preventDefault()
            onExplore()
          }}
          className="group relative inline-flex w-fit shrink-0 items-center gap-3 rounded-full bg-[var(--btn-text)] px-6 py-3.5 text-sm font-semibold text-[var(--btn)] transition hover:bg-white"
        >
          Explore their stories <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </a>
      </div>
    </section>
  )
}

export default PromoBanner