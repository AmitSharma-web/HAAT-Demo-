import SocialLinks from './SocialLinks.jsx'

function Footer({ onNavigate }) {
  return (
    <footer className="relative overflow-hidden border-t border-[var(--border)] bg-[var(--nav)]">
      <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-[var(--sale)]/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-serif text-4xl font-semibold tracking-[-0.04em] text-[var(--text)]"
          >
            haat<span className="text-[var(--sale)]">.</span>
          </button>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[var(--muted)]">
            A happy little marketplace for thoughtful things and the people who make them.
          </p>

          <div className="mt-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">Made with care by</p>
            <p className="mt-2 font-serif text-2xl font-medium text-[var(--text)]">Amit Sharma</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted)]">
              A full-stack developer crafting fast, accessible web experiences — this Haat
              storefront is a React + Vite + Tailwind project built for smooth, joyful shopping.
            </p>

            <div className="mt-6">
              <SocialLinks tone="dark" />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">Here to help</h2>
          <ul className="mt-5 space-y-3 text-sm text-[var(--muted)]">
            <li><a className="group inline-flex items-center gap-2 transition hover:text-[var(--accent)]" href="#home">Shipping & returns <span className="opacity-0 transition group-hover:opacity-100">→</span></a></li>
            <li><a className="group inline-flex items-center gap-2 transition hover:text-[var(--accent)]" href="#home">Contact us <span className="opacity-0 transition group-hover:opacity-100">→</span></a></li>
            <li><a className="group inline-flex items-center gap-2 transition hover:text-[var(--accent)]" href="#home">FAQs <span className="opacity-0 transition group-hover:opacity-100">→</span></a></li>
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">The Haat note</h2>
          <p className="mt-5 text-sm leading-6 text-[var(--muted)]">Little updates, lovely finds, and stories from our makers.</p>
          <p className="mt-6 text-xs text-[var(--muted)]/70">© 2026 Haat. Crafted by Amit Sharma.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer