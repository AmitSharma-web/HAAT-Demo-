import AccountMenu from './AccountMenu.jsx'
import Marquee from './Marquee.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const navigation = [
  { label: 'Discover', page: 'home' },
  { label: 'Shop all', page: 'shop' },
  { label: 'Home', page: 'shop', category: 'Home' },
  { label: 'Fashion', page: 'shop', category: 'Fashion' },
  { label: 'Beauty', page: 'shop', category: 'Beauty' },
]

function Header({ cartCount, page, onNavigate, search, onSearchChange }) {
  return (
    <>
      <Marquee />
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--nav)]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="shrink-0 font-serif text-3xl font-semibold tracking-[-0.04em] text-[var(--text)]"
            aria-label="Haat home"
          >
            haat<span className="text-[var(--sale)]">.</span>
          </button>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
            {navigation.map((item) => (
              <button
                type="button"
                className={`relative py-1 text-sm transition-colors hover:text-[var(--accent)] ${
                  page === item.page && (item.page === 'home' || !item.category)
                    ? 'text-[var(--text)] after:absolute after:inset-x-0 after:-bottom-1.5 after:mx-auto after:h-px after:w-4 after:bg-[var(--accent)]'
                    : 'text-[var(--muted)]'
                }`}
                onClick={() => onNavigate(item.page, item.category)}
                key={item.label}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <label className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-2.5 transition-colors focus-within:border-[var(--accent)]/50 focus-within:bg-[var(--surface)] sm:flex">
              <span aria-hidden="true" className="text-lg leading-none text-[var(--muted)]">⌕</span>
              <span className="sr-only">Search products</span>
              <input
                className="w-32 bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)] focus:w-44"
                placeholder="Search finds..."
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
              />
            </label>
            <ThemeToggle />
            <AccountMenu onNavigate={onNavigate} />
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[var(--text)] transition duration-300 hover:scale-105 hover:bg-[var(--surface-2)] active:scale-95"
              aria-label={`Shopping bag, ${cartCount} items`}
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M5 8h14l-1 12H6L5 8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              {cartCount > 0 && (
                <span key={cartCount} className="cart-count-pop absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--sale)] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
        <div className="border-t border-[var(--border)] px-5 py-2 sm:hidden">
          <label className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/60 px-4 py-2">
            <span aria-hidden="true" className="text-lg leading-none text-[var(--muted)]">⌕</span>
            <span className="sr-only">Search products</span>
            <input
              className="w-full bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
              placeholder="Search finds..."
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>
        </div>
      </header>
    </>
  )
}

export default Header