import Icon from './Icon.jsx'

function PromoBanner({ onExplore }) {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="reveal-on-scroll flex flex-col justify-between gap-8 rounded-3xl border border-[var(--border)] bg-[var(--surface-2)] px-7 py-10 text-[var(--text)] sm:flex-row sm:items-center sm:px-14 sm:py-14">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Independent ateliers
          </p>
          <h2 className="mt-2 text-balance font-display text-3xl font-normal leading-tight tracking-[-0.02em] sm:text-5xl">
            Every piece has a person behind it.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-7 text-[var(--muted)] sm:text-base">
            Discover small-batch goods crafted with intention and quiet detail.
          </p>
        </div>
        <button type="button" onClick={onExplore} className="btn btn-primary w-fit shrink-0 px-7 py-4">
          Browse the market <Icon name="arrow" className="icon-nudge" />
        </button>
      </div>
    </section>
  )
}

export default PromoBanner
