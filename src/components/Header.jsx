import AccountMenu from './AccountMenu.jsx'
import Icon from './Icon.jsx'
import Marquee from './Marquee.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const navigation = [
  { label: 'Discover', page: 'home' },
  { label: 'Shop all', page: 'shop', category: 'All' },
  { label: 'Home', page: 'shop', category: 'Home' },
  { label: 'Fashion', page: 'shop', category: 'Fashion' },
  { label: 'Tech', page: 'shop', category: 'Tech' },
  { label: 'Beauty', page: 'shop', category: 'Beauty' },
]

function SearchBox({ id, value, onChange, onSubmit, className }) {
  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className={`items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-[var(--muted)] transition-colors focus-within:border-[var(--accent)] ${className}`}
    >
      <Icon name="search" className="h-4 w-4 shrink-0" />
      <label htmlFor={id} className="sr-only">Search products</label>
      <input
        id={id}
        type="search"
        className="w-full min-w-0 bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
        placeholder="Search the shop"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </form>
  )
}

function Navigation({ page, activeCategory, onNavigate, className }) {
  return (
    <nav className={className} aria-label="Main navigation">
      {navigation.map((item) => {
        const active = page === item.page && (item.page !== 'shop' || item.category === activeCategory)
        return (
          <button
            type="button"
            key={item.label}
            aria-current={active ? 'page' : undefined}
            onClick={() => onNavigate(item.page, item.category)}
            className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
              active
                ? 'bg-[var(--surface-2)] text-[var(--accent)]'
                : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
            }`}
          >
            {item.label}
          </button>
        )
      })}
    </nav>
  )
}

function Header({ cartCount, page, activeCategory, onNavigate, search, onSearchChange }) {
  const openResults = () => onNavigate('shop')

  return (
    <>
      <Marquee />
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--nav)]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="shrink-0 font-display text-3xl font-extrabold tracking-[-0.04em] text-[var(--text)]"
            aria-label="Haat home"
          >
            haat<span className="text-[var(--sale)]">.</span>
          </button>

          <Navigation
            page={page}
            activeCategory={activeCategory}
            onNavigate={onNavigate}
            className="hidden items-center gap-1 lg:flex"
          />

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <SearchBox
              id="search-desktop"
              value={search}
              onChange={onSearchChange}
              onSubmit={openResults}
              className="hidden w-48 sm:flex xl:w-60"
            />
            <ThemeToggle />
            <AccountMenu onNavigate={onNavigate} />
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
              aria-label={`Shopping bag, ${cartCount} items`}
            >
              <Icon name="bag" />
              {cartCount > 0 && (
                <span key={cartCount} className="cart-count-pop absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--btn)] px-1 text-[11px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="border-t border-[var(--border)] px-5 py-2 sm:px-8 lg:hidden">
          <SearchBox
            id="search-mobile"
            value={search}
            onChange={onSearchChange}
            onSubmit={openResults}
            className="mb-1 flex sm:hidden"
          />
          <Navigation
            page={page}
            activeCategory={activeCategory}
            onNavigate={onNavigate}
            className="-mx-2 flex gap-1 overflow-x-auto [scrollbar-width:none]"
          />
        </div>
      </header>
    </>
  )
}

export default Header
