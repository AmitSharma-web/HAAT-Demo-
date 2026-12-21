import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import AuthPromptModal from './AuthPromptModal.jsx'
import { useAuth } from '../context/useAuth.js'
import ProductPage from '../pages/ProductPage.jsx'
import ProfilePage from '../pages/ProfilePage.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import SignupPage from '../pages/auth/SignupPage.jsx'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx'
import VerifyOtpPage from '../pages/auth/VerifyOtpPage.jsx'

const FAVORITES_STORAGE_KEY = 'haat-favorites'
const SHOP_TYPED_WORDS = ['clothes.', 'shoes.', 'watches.', 'perfumes.', 'haat.']
const AUTH_PAGES = ['login', 'signup', 'forgot', 'reset', 'verify-otp']
const SIMPLE_PAGES = ['home', 'shop', 'cart', 'profile', ...AUTH_PAGES]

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
  const { user } = useAuth()
  const { items: cartItems, quantities, itemCount, addItem, changeQuantity, clearCart } = useCart()
  const [authPromptOpen, setAuthPromptOpen] = useState(false)
  const [toast, setToast] = useState('')
  const toastTimerRef = useRef(null)

  const showToast = useCallback((message) => {
    setToast(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2200)
  }, [])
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
            entry.target.classList.remove('reveal-pending')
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

  const guardedAddItem = useCallback(
    (productId) => {
      if (!user) {
        setAuthPromptOpen(true)
        return
      }
      addItem(productId)
      const item = products.find((p) => p.id === productId)
      showToast(item ? `Added ${item.name} to bag` : 'Added to bag')
    },
    [user, addItem, products, showToast],
  )

  const guardedChangeQuantity = useCallback(
    (productId, nextQuantity) => {
      if (!user && nextQuantity > 0) {
        setAuthPromptOpen(true)
        return
      }
      changeQuantity(productId, nextQuantity)
      if (nextQuantity <= 0) {
        showToast('Removed from bag')
      }
    },
    [user, changeQuantity, showToast],
  )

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
        activeCategory={activeCategory}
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
            onUpdateQuantity={guardedChangeQuantity}
            onClearCart={clearCart}
          />
        ) : page === 'product' ? (
          <ProductPage
            productId={route.id}
            products={products}
            quantities={quantities}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onAddToCart={guardedAddItem}
            onUpdateQuantity={guardedChangeQuantity}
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
        ) : page === 'verify-otp' ? (
          <VerifyOtpPage onNavigate={navigate} />
        ) : page === 'profile' ? (
          <ProfilePage onNavigate={navigate} />
        ) : page === 'shop' ? (
          <>
            <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
              <h1 className="font-display text-[clamp(2.9rem,8vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[var(--heading-ink)]">
                <span className="mr-[0.25em] inline-block">Shop</span>
                <Typewriter words={SHOP_TYPED_WORDS} caretClassName="bg-[var(--marigold)]" />
              </h1>
              <p className="mt-5 max-w-md text-lg leading-8 text-[var(--muted)]">
                Considered finds for your home, wardrobe, and everyday rituals.
              </p>
            </section>
            <CategoryList activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
            <ProductGrid
              products={visibleProducts}
              quantities={quantities}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onAddToCart={guardedAddItem}
              onUpdateQuantity={guardedChangeQuantity}
              onOpen={openProduct}
            />
          </>
        ) : (
          <>
            <Hero
              products={products.slice(0, 3)}
              onShop={() => navigate('shop', 'All')}
              onOpen={openProduct}
            />
            <CategoryList activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
            <ProductGrid
              products={visibleProducts.slice(0, 8)}
              quantities={quantities}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onAddToCart={guardedAddItem}
              onUpdateQuantity={guardedChangeQuantity}
              onOpen={openProduct}
              onViewAll={() => navigate('shop')}
            />
            <PromoBanner onExplore={() => navigate('shop', 'All')} />
          </>
        )}
      </main>
      <Footer onNavigate={navigate} />
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-3 text-sm font-medium text-[var(--text)] shadow-lift"
        >
          {toast}
        </div>
      )}
      <AuthPromptModal
        open={authPromptOpen}
        onClose={() => setAuthPromptOpen(false)}
        onSignIn={() => {
          setAuthPromptOpen(false)
          navigate('login')
        }}
        onSignUp={() => {
          setAuthPromptOpen(false)
          navigate('signup')
        }}
      />
    </div>
  )
}

export default Main
