import { useEffect, useState } from 'react'

const RAZORPAY_METHODS = [
  { id: 'upi', label: 'UPI', hint: 'GPay · PhonePe · BHIM' },
  { id: 'card', label: 'Card', hint: 'Visa · Mastercard · RuPay' },
  { id: 'netbanking', label: 'Netbanking', hint: 'HDFC · ICICI · SBI' },
  { id: 'wallet', label: 'Wallet', hint: 'Paytm · Amazon Pay' },
]

const BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank']
const WALLETS = ['PhonePe Wallet', 'Paytm', 'Amazon Pay', 'Freecharge']

function RazorpayDemoModal({ open, amount, customer, onClose, onSuccess }) {
  const [method, setMethod] = useState('upi')
  const [upiId, setUpiId] = useState('success@razorpay')
  const [bank, setBank] = useState(BANKS[0])
  const [wallet, setWallet] = useState(WALLETS[0])
  const [processing, setProcessing] = useState(false)
  const [failureMessage, setFailureMessage] = useState('')

  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !processing) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, processing, onClose])

  if (!open) return null

  const simulatePayment = (shouldFail = false) => {
    setFailureMessage('')
    setProcessing(true)
    window.setTimeout(() => {
      setProcessing(false)
      if (shouldFail) {
        setFailureMessage('Payment declined in demo mode. Please try again or choose another method.')
        return
      }
      const randomHex = Math.random().toString(16).slice(2, 12)
      const labelMap = {
        upi: `Razorpay UPI (${upiId || 'upi'})`,
        card: 'Razorpay Card (•••• 4242)',
        netbanking: `Razorpay Netbanking (${bank})`,
        wallet: `Razorpay Wallet (${wallet})`,
      }
      onSuccess({
        razorpayPaymentId: `pay_demo_${randomHex}`,
        razorpayMethod: labelMap[method],
      })
    }, 1100)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="razorpay-demo-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
      onClick={() => !processing && onClose()}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-lift"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="bg-[#072654] px-6 py-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3395FF] font-display text-lg font-bold text-white">
                H
              </span>
              <div>
                <p id="razorpay-demo-title" className="text-sm font-semibold">
                  Haat Store
                </p>
                <p className="text-xs text-white/75">Razorpay Trusted Business · Demo</p>
              </div>
            </div>
            <button
              type="button"
              disabled={processing}
              onClick={onClose}
              aria-label="Close Razorpay checkout"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-xs text-white transition hover:bg-white/20 disabled:opacity-40"
            >
              ✕
            </button>
          </div>

          <div className="mt-4 flex items-end justify-between border-t border-white/15 pt-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-white/70">Payable amount</p>
              <p className="font-display text-2xl font-bold">${amount.toFixed(2)}</p>
            </div>
            <span className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-200">
              Test Mode
            </span>
          </div>
        </div>

        <div className="space-y-4 p-6">
          <div className="rounded-2xl bg-[var(--surface-2)] px-4 py-2.5 text-xs text-[var(--muted)]">
            <span className="font-semibold text-[var(--text)]">{customer.fullName || 'Customer'}</span>
            {customer.phone ? ` · ${customer.phone}` : ''}
            {customer.email ? ` · ${customer.email}` : ''}
          </div>

          {failureMessage && (
            <div className="rounded-2xl border border-[var(--sale)]/30 bg-[color-mix(in_srgb,var(--sale)_10%,transparent)] px-4 py-3 text-xs font-medium text-[var(--sale)]">
              {failureMessage}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {RAZORPAY_METHODS.map((item) => {
              const active = method === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={processing}
                  onClick={() => setMethod(item.id)}
                  className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                    active
                      ? 'border-[#3395FF] bg-[#3395FF]/10 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <span className="block text-xs font-semibold text-[var(--text)]">{item.label}</span>
                  <span className="block text-[11px]">{item.hint}</span>
                </button>
              )
            })}
          </div>

          {method === 'upi' && (
            <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-4">
              <label className="block text-xs font-semibold text-[var(--text)]" htmlFor="rzp-upi">
                UPI ID / VPA
              </label>
              <input
                id="rzp-upi"
                type="text"
                value={upiId}
                onChange={(event) => setUpiId(event.target.value)}
                placeholder="yourname@okaxis"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[#3395FF]"
              />
              <p className="text-[11px] text-[var(--muted)]">
                Demo tip: use <code className="text-[var(--text)]">success@razorpay</code> to simulate instant UPI approval.
              </p>
            </div>
          )}

          {method === 'card' && (
            <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-4">
              <input
                type="text"
                defaultValue="4111 1111 1111 4242"
                aria-label="Test card number"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[#3395FF]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  defaultValue="12/29"
                  aria-label="Expiry date"
                  className="w-1/2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[#3395FF]"
                />
                <input
                  type="text"
                  defaultValue="123"
                  aria-label="CVV"
                  className="w-1/2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[#3395FF]"
                />
              </div>
            </div>
          )}

          {method === 'netbanking' && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-4">
              <label className="block text-xs font-semibold text-[var(--text)]" htmlFor="rzp-bank">
                Select bank
              </label>
              <select
                id="rzp-bank"
                value={bank}
                onChange={(event) => setBank(event.target.value)}
                className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[#3395FF]"
              >
                {BANKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          )}

          {method === 'wallet' && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/60 p-4">
              <label className="block text-xs font-semibold text-[var(--text)]" htmlFor="rzp-wallet">
                Select wallet
              </label>
              <select
                id="rzp-wallet"
                value={wallet}
                onChange={(event) => setWallet(event.target.value)}
                className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] outline-none focus:border-[#3395FF]"
              >
                {WALLETS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={() => simulatePayment(false)}
              className="w-full rounded-full bg-[#3395FF] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1f84f2] disabled:opacity-60"
            >
              {processing ? 'Processing payment…' : `Pay $${amount.toFixed(2)} now`}
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => simulatePayment(true)}
              className="w-full rounded-full border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted)] transition hover:text-[var(--sale)] disabled:opacity-50"
            >
              Simulate failed payment
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RazorpayDemoModal
