import SocialLinks from './SocialLinks.jsx'

const CATEGORIES = ['Home', 'Fashion', 'Tech', 'Beauty']
const linkClass = 'text-white/70 transition-colors hover:text-[#d6b88d]'

function Footer({ onNavigate }) {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--feature)] text-[#f3f1eb]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-14 pt-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.8fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-5xl font-normal tracking-[-0.03em]"
          >
            haat<span className="text-[#d6b88d]">.</span>
          </button>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/70">
            A curated marketplace for thoughtful everyday objects and the independent studios behind them.
          </p>
          <p className="mb-4 mt-8 max-w-sm text-xs leading-6 text-white/60">
            Designed and built by <span className="font-semibold text-white">Amit Sharma</span>, full-stack developer.
          </p>
          <SocialLinks />
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d6b88d]">Shop</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {CATEGORIES.map((category) => (
              <li key={category}>
                <button type="button" onClick={() => onNavigate('shop', category)} className={linkClass}>
                  {category}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d6b88d]">Your Haat</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li><button type="button" onClick={() => onNavigate('profile')} className={linkClass}>My profile & orders</button></li>
            <li><button type="button" onClick={() => onNavigate('cart')} className={linkClass}>Your bag</button></li>
            <li><button type="button" onClick={() => onNavigate('login')} className={linkClass}>Sign in</button></li>
            <li><button type="button" onClick={() => onNavigate('signup')} className={linkClass}>Create an account</button></li>
          </ul>
          <p className="mt-8 text-xs leading-6 text-white/60">Complimentary delivery over $75 and 14-day returns.</p>
        </div>
      </div>
      <p className="border-t border-white/10 px-5 py-5 text-center text-xs tracking-wide text-white/55">
        © {new Date().getFullYear()} Haat. All rights reserved.
      </p>
    </footer>
  )
}

export default Footer
