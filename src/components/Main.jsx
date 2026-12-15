import { useCallback, useEffect, useMemo, useState } from 'react'
import CategoryList from './CategoryList.jsx'
import CartPage from './CartPage.jsx'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import Hero from './Hero.jsx'
import ProductGrid from './ProductGrid.jsx'
import PromoBanner from './PromoBanner.jsx'
import ScrollProgress from './ScrollProgress.jsx'
import Typewriter from './Typewriter.jsx'
import useCart from './useCart.js'
import useProducts from '../hooks/useProducts.js'
import useSmoothScroll, { scrollToTop } from './useSmoothScroll.js'
import ProductPage from '../pages/ProductPage.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import SignupPage from '../pages/auth/SignupPage.jsx'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx'

const FAVORITES_STORAGE_KEY = 'haat-favorites'
const SHOP_TYPED_WORDS = ['clothes.', 'shoes.', 'watches.', 'perfumes.', 'haat.']
const AUTH_PAGES = ['login', 'signup', 'forgot', 'reset']
const SIMPLE_PAGES = ['home', 'shop', 'cart', ...AUTH_PAGES]

function readStoredValue(key, fallback, isValid) {
  try {
    const stored = window.localStorage.getItem(key)
    if (!stored) return fallback

    const value = JSON.parse(stored)
    return isValid(value) ? value : fallback
  } catch (error) {
    console.error(`Unable to load ${key} from local storage.`, error)
    return fallback
  }
}

function parseRoute() {
  const hash = window.location.hash
  if (!hash || hash === '#/' || hash === '#') return { page: 'home' }

  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?')
  const segments = path.split('/').filter(Boolean)
  const params = new URLSearchParams(query)
  const page = segments[0] || 'home'

  if (page === 'product') {
    const id = Number(segments[1])
    return { page: 'product', id: Number.isInteger(id) && id > 0 ? id : null }
  }

  if (page === 'reset-password') {
    return { page: 'reset', token: params.get('token') || '' }
  }

  if (page === 'forgot-password') return { page: 'forgot' }

  return SIMPLE_PAGES.includes(page) ? { page } : { page: 'home' }
}

function routeHash(nextPage, options = {}) {
  if (nextPage === 'home') return ''
  if (nextPage === 'product') return `#/product/${options.id}`
  if (nextPage === 'forgot') return '#/forgot-password'
  if (nextPage === 'reset') {
    return `#/reset-password${options.token ? `?token=${encodeURIComponent(options.token)}` : ''}`
  }
  return `#/${nextPage}`
}

function Main() {
  useSmoothScroll()
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [route, setRoute] = useState(parseRoute)
  const { products } = useProducts()
  const { items: cartItems, quantities, itemCount, addItem, changeQuantity } = useCart()
  const [favorites, setFavorites] = useState(() =>
    readStoredValue(
      FAVORITES_STORAGE_KEY,
      [],
      (value) => Array.isArray(value) && value.every((id) => Number.isInteger(id) && id > 0),
    ),
  )

  const navigate = useCallback((nextPage, category, options = {}) => {
    if (category) setActiveCategory(category)

    const nextHash = routeHash(nextPage, options)
    if (nextHash !== window.location.hash) {
      window.history.pushState({}, '', nextHash || window.location.pathname)
    }

    setRoute(parseRoute())
    scrollToTop()
  }, [])

  useEffect(() => {
    const handleHistoryChange = () => setRoute(parseRoute())

    window.addEventListener('popstate', handleHistoryChange)
    window.addEventListener('hashchange', handleHistoryChange)
    return () => {
      window.removeEventListener('popstate', handleHistoryChange)
      window.removeEventListener('hashchange', handleHistoryChange)
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))
    } catch (error) {
      console.error('Unable to save favorites to local storage.', error)
    }
  }, [favorites])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal-on-scroll').forEach((element) => {
        element.classList.add('is-visible')
      })
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )

    document.querySelectorAll('.reveal-on-scroll:not(.is-visible)').forEach((element) => {
      element.classList.add('reveal-pending')
      observer.observe(element)
    })
    return () => observer.disconnect()
  }, [route.page, route.id, activeCategory, search, products])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory = activeCategory === 'All' || product.category === activeCategory
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.description}`
          .toLowerCase()
          .includes(query)

      return matchesCategory && matchesSearch
    })
  }, [products, activeCategory, search])

  const toggleFavorite = useCallback((id) => {
    setFavorites((ids) =>
      ids.includes(id) ? ids.filter((favoriteId) => favoriteId !== id) : [...ids, id],
    )
  }, [])

  const openProduct = useCallback(
    (id) => navigate('product', null, { id }),
    [navigate],
  )

  const page = route.page

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <ScrollProgress />
      <Header
        cartCount={itemCount}
        page={page}
        onNavigate={navigate}
        search={search}
        onSearchChange={setSearch}
      />
      <main key={`${page}:${route.id ?? ''}:${route.token ?? ''}`} className="page-enter">
        {page === 'cart' ? (
          <CartPage
            products={products}
            cartItems={cartItems}
            onNavigate={navigate}
            onUpdateQuantity={changeQuantity}
          />
        ) : page === 'product' ? (
          <ProductPage
            productId={route.id}
            products={products}
            quantities={quantities}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onAddToCart={addItem}
            onUpdateQuantity={changeQuantity}
            onNavigate={navigate}
          />
        ) : page === 'login' ? (
          <LoginPage onNavigate={navigate} />
        ) : page === 'signup' ? (
          <SignupPage onNavigate={navigate} />
        ) : page === 'forgot' ? (
          <ForgotPasswordPage onNavigate={navigate} />
        ) : page === 'reset' ? (
          <ResetPasswordPage token={route.token} onNavigate={navigate} />
        ) : page === 'shop' ? (
          <>
            <section className="mx-auto max-w-7xl px-5 pt-8 sm:px-8 sm:pt-12">
              <div className="reveal-on-scroll relative isolate overflow-hidden rounded-[2.5rem] border border-[var(--border)] bg-[var(--surface)]/70 px-6 py-12 shadow-soft sm:px-12 sm:py-16">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[color-mix(in_srgb,var(--sale)_16%,transparent)] blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] blur-3xl"
                />

                <div className="relative flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl">
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)]/70 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)] backdrop-blur">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--sale)]" />
                      The Haat edit
                    </span>

                    <h1 className="mt-6 font-serif text-[clamp(3rem,9vw,7rem)] font-medium leading-[0.92] tracking-[-0.03em] text-[var(--heading-ink)]">
                      <span className="block">Shop</span>
                      <span className="typewriter-line mt-1 block">
                        <Typewriter
                          words={SHOP_TYPED_WORDS}
                          textClassName="type-ink"
                          caretClassName="bg-[var(--type-accent)]"
                        />
                      </span>
                    </h1>

                    <p className="mt-6 max-w-md text-sm leading-6 text-[var(--muted)] sm:text-base">
                      Considered finds for your home, wardrobe, and everyday rituals.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <div className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]/70 px-5 py-4 backdrop-blur sm:px-6">
                      <p className="font-serif text-3xl font-medium leading-none text-[var(--text)]">
                        {visibleProducts.length}
                      </p>
                      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                        finds in view
                      </p>
                    </div>
                    <div className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)]/70 px-5 py-4 backdrop-blur sm:px-6">
                      <p className="font-serif text-3xl font-medium leading-none text-[var(--text)]">
                        {activeCategory === 'All' ? 'All' : activeCategory}
                      </p>
                      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                        category
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <CategoryList activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
            <ProductGrid
              products={visibleProducts}
              quantities={quantities}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onAddToCart={addItem}
              onUpdateQuantity={changeQuantity}
              onOpen={openProduct}
            />
          </>
        ) : (
          <>
            <Hero onShop={() => navigate('shop')} />
            <CategoryList activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
            <ProductGrid
              products={visibleProducts.slice(0, 8)}
              quantities={quantities}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onAddToCart={addItem}
              onUpdateQuantity={changeQuantity}
              onOpen={openProduct}
              onViewAll={() => navigate('shop')}
            />
            <PromoBanner onExplore={() => navigate('shop')} />
          </>
        )}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  )
}

export default Main
