import { useState } from 'react'
import QuantityControl from './QuantityControl.jsx'

const PAYMENT_METHODS = [
  { id: 'card', label: 'Card', hint: 'Visa · Mastercard' },
  { id: 'upi', label: 'UPI', hint: 'GPay · PhonePe' },
  { id: 'paypal', label: 'PayPal', hint: 'Pay with PayPal' },
  { id: 'cod', label: 'Cash', hint: 'Pay on delivery' },
]

function TrashIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m2 0-1 13H8L7 7m3 4v6m4-6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CartPage({ products, cartItems, onNavigate, onUpdateQuantity }) {
  const [payment, setPayment] = useState('card')
  const [placed, setPlaced] = useState(false)

  const cartProducts = cartItems
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id)
      return product ? { ...product, quantity: item.quantity } : null
    })
    .filter(Boolean)

  const subtotal = cartProducts.reduce((total, item) => total + item.price * item.quantity, 0)
  const shipping = subtotal === 0 || subtotal >= 75 ? 0 : 6
  const total = subtotal + shipping

  return (
    <section className="mx-auto min-h-[65vh] max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="reveal-on-scroll">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">Your good finds</p>
        <h1 className="mt-3 font-serif text-5xl font-medium tracking-[-0.02em] text-[var(--text)] sm:text-6xl">Your bag<span className="text-[var(--sale)]">.</span></h1>
      </div>

      {cartProducts.length === 0 ? (
        <div className="reveal-on-scroll mt-10 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/60 px-6 py-16 text-center sm:py-20">
          <span className="text-5xl text-[var(--sale)]" aria-hidden="true">✳</span>
          <h2 className="mt-5 font-serif text-2xl font-medium text-[var(--text)] sm:text-3xl">Your bag is taking a little breather.</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Find something lovely to bring home.</p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-7 rounded-full bg-[var(--btn)] px-7 py-3.5 text-sm font-semibold text-[var(--btn-text)] shadow-soft transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--btn-hover)] hover:shadow-lift"
          >
            Explore the shop <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : placed ? (
        <div className="reveal-on-scroll mt-10 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)]/60 px-6 py-16 text-center sm:py-20">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--success)] text-3xl text-white" aria-hidden="true">✓</span>
          <h2 className="mt-6 font-serif text-3xl font-medium text-[var(--text)]">Order placed — demo!</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            This was a demo checkout via {PAYMENT_METHODS.find((method) => method.id === payment)?.label}. No real payment was taken.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="mt-7 rounded-full bg-[var(--btn)] px-7 py-3.5 text-sm font-semibold text-[var(--btn-text)] shadow-soft transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--btn-hover)] hover:shadow-lift"
          >
            Keep shopping <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-4">
            {cartProducts.map((item, index) => (
              <article
                key={item.id}
                className="reveal-on-scroll flex gap-4 rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-soft sm:gap-6 sm:p-5"
                style={{ transitionDelay: `${index * 70}ms` }}
              >
                <img src={item.image} alt={item.name} loading="lazy" decoding="async" className="h-28 w-24 rounded-2xl object-cover ring-hairline sm:h-36 sm:w-32" />
                <div className="flex min-w-0 flex-1 flex-col justify-between py-1 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">{item.category}</p>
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
                  <div className="mt-4 flex items-center justify-between gap-3 sm:mt-0 sm:justify-end sm:gap-5">
                    <QuantityControl
                      quantity={item.quantity}
                      productName={item.name}
                      onDecrease={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      onIncrease={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    />
                    <p className="min-w-16 text-right font-serif text-base font-medium text-[var(--text)]">${(item.price * item.quantity).toFixed(2)}</p>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 0)}
                      aria-label={`Remove ${item.name} from bag`}
                      title="Remove"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--sale)] transition hover:scale-105 hover:bg-[color-mix(in_srgb,var(--sale)_14%,transparent)] active:scale-95"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
            <button type="button" onClick={() => onNavigate('shop')} className="group pt-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]">
              <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:-translate-x-1">←</span> Keep browsing
            </button>
          </div>

          <aside className="reveal-on-scroll h-fit rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface-2)] p-6 shadow-soft sm:p-8">
            <h2 className="font-serif text-2xl font-medium text-[var(--text)]">The little details</h2>
            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between text-[var(--muted)]">
                <span>Subtotal</span><span className="font-medium text-[var(--text)]">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Shipping</span><span className="font-medium text-[var(--text)]">{shipping ? `$${shipping.toFixed(2)}` : 'On us'}</span>
              </div>
              {subtotal > 0 && subtotal < 75 && (
                <p className="rounded-2xl bg-[var(--surface)]/70 px-4 py-3 text-xs leading-5 text-[var(--muted)]">
                  You’re ${(75 - subtotal).toFixed(2)} away from free shipping.
                </p>
              )}
              <div className="border-t border-[var(--border)] pt-4">
                <div className="flex justify-between font-serif text-lg font-medium text-[var(--text)]">
                  <span>Total</span><span>${total.toFixed(2)}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">Taxes included where applicable</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">Payment method · demo</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((method) => {
                  const active = payment === method.id
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPayment(method.id)}
                      aria-pressed={active}
                      className={`rounded-2xl border px-3 py-2.5 text-left transition duration-300 ${
                        active
                          ? 'border-[var(--btn)] bg-[var(--btn)] text-[var(--btn-text)] shadow-soft'
                          : 'border-[var(--border)] bg-[var(--surface)]/70 text-[var(--text)] hover:border-[var(--accent)]/40 hover:bg-[var(--surface)]'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{method.label}</span>
                      <span className={`block text-[10px] ${active ? 'opacity-60' : 'text-[var(--muted)]'}`}>{method.hint}</span>
                    </button>
                  )
                })}
              </div>
              {payment === 'card' && (
                <div className="mt-3 space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 p-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="4242 4242 4242 4242"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                  />
                  <div className="flex gap-2">
                    <input type="text" placeholder="MM/YY" className="w-1/2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]" />
                    <input type="text" placeholder="CVC" className="w-1/2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]" />
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setPlaced(true)}
              className="mt-6 w-full rounded-full bg-[var(--btn)] px-6 py-4 text-sm font-semibold text-[var(--btn-text)] shadow-soft transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--btn-hover)] hover:shadow-lift active:translate-y-0"
            >
              Pay ${total.toFixed(2)} <span className="opacity-60">(Demo)</span>
            </button>
            <p className="mt-3 text-center text-xs text-[var(--muted)]">Demo checkout — no real payment is processed.</p>
          </aside>
        </div>
      )}
    </section>
  )
}

export default CartPage