import { useState } from 'react'
import { useAuth } from '../context/useAuth.js'
import { api } from '../lib/api.js'
import Icon from './Icon.jsx'
import QuantityControl from './QuantityControl.jsx'
import RazorpayDemoModal from './RazorpayDemoModal.jsx'

const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Razorpay (Demo)', hint: 'UPI · Cards · Netbanking · Wallets' },
  { id: 'cod', label: 'Cash on Delivery', hint: 'Pay when your order arrives' },
]

const FREE_SHIPPING_AT = 75
const SHIPPING_FEE = 6

function CartPage({ products, cartItems, onNavigate, onUpdateQuantity, onClearCart }) {
  const { user } = useAuth()
  const [paymentMethod, setPaymentMethod] = useState('razorpay')
  const [promoInput, setPromoInput] = useState('')
  const [appliedPromo, setAppliedPromo] = useState('')
  const [promoMessage, setPromoMessage] = useState('')
  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [razorpayOpen, setRazorpayOpen] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const cartProducts = cartItems
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id)
      return product ? { ...product, quantity: item.quantity } : null
    })
    .filter(Boolean)

  const subtotal = cartProducts.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = appliedPromo === 'HAAT10' ? Number((subtotal * 0.1).toFixed(2)) : 0
  const discountedSubtotal = Math.max(0, subtotal - discount)
  const shippingCost = discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE
  const total = Number((discountedSubtotal + shippingCost).toFixed(2))

  const updateShipping = (key) => (event) => {
    setShipping((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setServerError('')
  }

  const applyPromo = (event) => {
    event.preventDefault()
    const code = promoInput.trim().toUpperCase()
    if (!code) return
    if (code === 'HAAT10') {
      setAppliedPromo('HAAT10')
      setPromoMessage('HAAT10 applied — 10% off your order!')
    } else {
      setAppliedPromo('')
      setPromoMessage('Try code HAAT10 for 10% off.')
    }
  }

  const validateShipping = () => {
    const next = {}
    if (shipping.fullName.trim().length < 2) next.fullName = 'Enter your full name.'
    if (!shipping.phone.trim()) next.phone = 'Enter your phone number.'
    if (!shipping.address.trim()) next.address = 'Enter your street address.'
    if (!shipping.city.trim()) next.city = 'Enter your city.'
    if (!shipping.postalCode.trim()) next.postalCode = 'Enter your PIN / ZIP code.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submitOrder = async (extraPayment = {}) => {
    setSubmitting(true)
    setServerError('')
    try {
      const data = await api.createOrder({
        items: cartProducts.map((item) => ({ id: item.id, quantity: item.quantity })),
        shipping: {
          fullName: shipping.fullName.trim(),
          email: shipping.email.trim() || user?.email || '',
          phone: shipping.phone.trim(),
          address: shipping.address.trim(),
          city: shipping.city.trim(),
          state: shipping.state.trim(),
          postalCode: shipping.postalCode.trim(),
        },
        promoCode: appliedPromo,
        paymentMethod,
        ...extraPayment,
      })
      setConfirmedOrder(data.order)
      setRazorpayOpen(false)
      onClearCart?.()
    } catch (error) {
      setServerError(error.message)
      setRazorpayOpen(false)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCheckout = (event) => {
    event.preventDefault()
    if (!user) {
      onNavigate('login')
      return
    }
    if (!validateShipping()) return

    if (paymentMethod === 'razorpay') {
      setRazorpayOpen(true)
      return
    }
    submitOrder()
  }

  if (confirmedOrder) {
    return (
      <section className="mx-auto min-h-[65vh] max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="card p-8 text-center sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success)] text-[var(--bg)]">
            <Icon name="check" className="draw-check h-8 w-8" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            Order confirmed
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-[var(--text)] sm:text-4xl">
            Thank you, {confirmedOrder.shipping.fullName.split(' ')[0]}!
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Order <strong className="text-[var(--text)]">{confirmedOrder.id}</strong> placed via{' '}
            <strong className="text-[var(--text)]">{confirmedOrder.payment.channel}</strong>.
          </p>

          <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/70 p-5 text-left text-sm">
            <div className="flex flex-wrap justify-between gap-2 border-b border-[var(--border)] pb-3">
              <div>
                <p className="text-xs text-[var(--muted)]">Payment ID</p>
                <p className="font-mono text-xs font-semibold text-[var(--text)]">
                  {confirmedOrder.payment.paymentId}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--muted)]">Total paid</p>
                <p className="font-display text-lg font-bold text-[var(--text)]">
                  ${confirmedOrder.total.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-xs text-[var(--muted)]">
              <p className="font-semibold text-[var(--text)]">Delivering to:</p>
              <p>
                {confirmedOrder.shipping.fullName} · {confirmedOrder.shipping.phone}
              </p>
              <p>
                {confirmedOrder.shipping.address}, {confirmedOrder.shipping.city}
                {confirmedOrder.shipping.state ? `, ${confirmedOrder.shipping.state}` : ''} —{' '}
                {confirmedOrder.shipping.postalCode}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="btn btn-primary"
            >
              View in Profile & Orders <Icon name="arrow" className="icon-nudge" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-2)]"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Checkout
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-[-0.02em] text-[var(--text)] sm:text-5xl">
            Your bag & delivery<span className="text-[var(--sale)]">.</span>
          </h1>
        </div>
        {cartProducts.length > 0 && (
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
          >
            ← Keep browsing
          </button>
        )}
      </div>

      {cartProducts.length === 0 ? (
        <div className="mt-10 card px-6 py-16 text-center sm:py-20">
          <Icon name="bag" className="mx-auto h-14 w-14 text-[var(--accent)]" />
          <h2 className="mt-5 font-display text-2xl font-bold text-[var(--text)] sm:text-3xl">
            Your bag is taking a little breather.
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Find something lovely to bring home.</p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="btn btn-primary mt-7"
          >
            Explore the shop <Icon name="arrow" className="icon-nudge" />
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_420px]">
          <div className="space-y-6">
            <div className="space-y-4">
              {cartProducts.map((item) => (
                <article
                  key={item.id}
                  className="flex gap-4 card p-3 sm:gap-5 sm:p-4"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    className="h-24 w-20 rounded-2xl object-cover ring-hairline sm:h-28 sm:w-24"
                  />
                  <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                        {item.category}
                      </p>
                      <h2 className="mt-1 truncate text-sm font-semibold text-[var(--text)] sm:text-base">
                        <button
                          type="button"
                          onClick={() => onNavigate('product', null, { id: item.id })}
                          className="max-w-full truncate text-left transition hover:text-[var(--accent)]"
                        >
                          {item.name}
                        </button>
                      </h2>
                      <p className="mt-1 text-sm text-[var(--muted)]">${item.price.toFixed(2)}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 sm:mt-0 sm:justify-end sm:gap-4">
                      <QuantityControl
                        quantity={item.quantity}
                        productName={item.name}
                        onDecrease={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        onIncrease={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      />
                      <p className="min-w-16 text-right font-display text-base font-semibold text-[var(--text)]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 0)}
                        aria-label={`Remove ${item.name} from bag`}
                        title="Remove"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--sale)] transition hover:bg-[color-mix(in_srgb,var(--sale)_14%,transparent)]"
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[var(--text)]">
                Delivery details
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Where should we send your Haat order?
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)]" htmlFor="chk-name">
                    Full name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={shipping.fullName}
                    onChange={updateShipping('fullName')}
                    placeholder="Aarav Sharma"
                    className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-[var(--sale)]">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)]" htmlFor="chk-phone">
                    Mobile number
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    value={shipping.phone}
                    onChange={updateShipping('phone')}
                    placeholder="+91 98765 43210"
                    className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-[var(--sale)]">{errors.phone}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--muted)]" htmlFor="chk-address">
                    Street address
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    value={shipping.address}
                    onChange={updateShipping('address')}
                    placeholder="House no., street, apartment or landmark"
                    className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                  {errors.address && <p className="mt-1 text-xs text-[var(--sale)]">{errors.address}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--muted)]" htmlFor="chk-city">
                    City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    value={shipping.city}
                    onChange={updateShipping('city')}
                    placeholder="Bengaluru"
                    className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                  {errors.city && <p className="mt-1 text-xs text-[var(--sale)]">{errors.city}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--muted)]" htmlFor="chk-state">
                      State
                    </label>
                    <input
                      id="chk-state"
                      type="text"
                      value={shipping.state}
                      onChange={updateShipping('state')}
                      placeholder="Karnataka"
                      className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--muted)]" htmlFor="chk-pin">
                      PIN / ZIP
                    </label>
                    <input
                      id="chk-pin"
                      type="text"
                      value={shipping.postalCode}
                      onChange={updateShipping('postalCode')}
                      placeholder="560001"
                      className="mt-1.5 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    />
                    {errors.postalCode && <p className="mt-1 text-xs text-[var(--sale)]">{errors.postalCode}</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <aside className="h-fit card p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[var(--text)]">Order summary</h2>

            <form onSubmit={applyPromo} className="mt-5 flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value)}
                placeholder="Promo code (try HAAT10)"
                className="flex-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
              >
                Apply
              </button>
            </form>
            {promoMessage && (
              <p className="mt-1.5 text-xs text-[var(--accent)]">{promoMessage}</p>
            )}

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between text-[var(--muted)]">
                <span>Subtotal</span>
                <span className="font-medium text-[var(--text)]">${subtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[var(--success)]">
                  <span>Promo ({appliedPromo})</span>
                  <span className="font-semibold">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[var(--muted)]">
                <span>Shipping</span>
                <span className="font-medium text-[var(--text)]">
                  {shippingCost ? `$${shippingCost.toFixed(2)}` : 'Free'}
                </span>
              </div>

              <div className="rounded-xl bg-[var(--surface-2)] px-4 py-3">
                <p className="text-xs text-[var(--text)]">
                  {discountedSubtotal < FREE_SHIPPING_AT
                    ? `Add $${(FREE_SHIPPING_AT - discountedSubtotal).toFixed(2)} more for free shipping`
                    : 'You’ve unlocked free shipping!'}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-[var(--marigold)] transition-[width] duration-500 ease-out"
                    style={{ width: `${Math.min(100, (discountedSubtotal / FREE_SHIPPING_AT) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <div className="flex justify-between font-display text-xl font-bold text-[var(--text)]">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">Taxes included where applicable</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                Payment method
              </p>
              <div className="mt-3 space-y-2">
                {PAYMENT_METHODS.map((method) => {
                  const active = paymentMethod === method.id
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      aria-pressed={active}
                      className={`w-full rounded-2xl border px-4 py-3 text-left transition duration-200 ${
                        active
                          ? 'border-[var(--feature)] bg-[var(--feature)] text-white'
                          : 'border-[var(--border)] bg-[var(--surface)]/70 text-[var(--text)] hover:border-[var(--accent)]/40 hover:bg-[var(--surface)]'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{method.label}</span>
                      <span className={`block text-xs ${active ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                        {method.hint}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {serverError && (
              <p className="mt-4 rounded-2xl border border-[var(--sale)]/30 bg-[color-mix(in_srgb,var(--sale)_10%,transparent)] px-4 py-2.5 text-xs font-medium text-[var(--sale)]">
                {serverError}
              </p>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleCheckout}
              className="btn btn-primary mt-6 w-full py-4"
            >
              {!user
                ? 'Sign in to checkout'
                : submitting
                  ? 'Placing order…'
                  : paymentMethod === 'razorpay'
                    ? `Pay $${total.toFixed(2)} with Razorpay`
                    : `Place COD order · $${total.toFixed(2)}`}
            </button>
            <p className="mt-3 text-center text-xs text-[var(--muted)]">
              Demo checkout — no real money is charged.
            </p>
          </aside>
        </div>
      )}

      <RazorpayDemoModal
        open={razorpayOpen}
        amount={total}
        customer={{
          fullName: shipping.fullName.trim() || user?.name || '',
          email: shipping.email.trim() || user?.email || '',
          phone: shipping.phone.trim() || user?.phone || '',
        }}
        onClose={() => setRazorpayOpen(false)}
        onSuccess={({ razorpayPaymentId, razorpayMethod }) =>
          submitOrder({ razorpayPaymentId, razorpayMethod })
        }
      />
    </section>
  )
}

export default CartPage
