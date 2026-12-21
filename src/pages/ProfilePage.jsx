import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth.js'
import { api } from '../lib/api.js'
import Icon from '../components/Icon.jsx'

const RETURN_REASONS = [
  'Damaged or defective item',
  'Wrong item received',
  'Size or fit issue',
  'Quality not as expected',
  'Changed my mind',
  'Other',
]

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return iso
  }
}

function ProfilePage({ onNavigate }) {
  const { user, updateProfile } = useAuth()
  const [orders, setOrders] = useState([])
  const [summary, setSummary] = useState({ totalOrders: 0, totalSpent: 0, paymentModes: {} })
  const [loadingOrders, setLoadingOrders] = useState(() => Boolean(user))
  const [ordersError, setOrdersError] = useState('')

  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState(user?.name || '')
  const [savingName, setSavingName] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')

  const [deliveringId, setDeliveringId] = useState('')
  const [returnTarget, setReturnTarget] = useState(null)
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0])
  const [returnNote, setReturnNote] = useState('')
  const [submittingReturn, setSubmittingReturn] = useState(false)
  const [returnError, setReturnError] = useState('')

  useEffect(() => {
    if (!user) return undefined

    const controller = new AbortController()

    api
      .orders(controller.signal)
      .then((data) => {
        setOrdersError('')
        setOrders(Array.isArray(data?.orders) ? data.orders : [])
        setSummary(
          data?.summary || {
            totalOrders: data?.orders?.length || 0,
            totalSpent: 0,
            paymentModes: {},
          },
        )
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setOrdersError(error.message)
      })
      .finally(() => setLoadingOrders(false))

    return () => controller.abort()
  }, [user])

  if (!user) {
    return (
      <section className="mx-auto min-h-[65vh] max-w-3xl px-5 py-16 text-center sm:px-8">
        <div className="card p-8 sm:p-12">
          <h1 className="font-display text-3xl font-bold text-[var(--text)]">
            Sign in to view your profile
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            See your placed orders, payment methods, and manage returns.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={() => onNavigate('login')} className="btn btn-primary">
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onNavigate('signup')}
              className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-2)]"
            >
              Create account
            </button>
          </div>
        </div>
      </section>
    )
  }

  const saveName = async (event) => {
    event.preventDefault()
    if (nameInput.trim().length < 2) return
    setSavingName(true)
    setProfileMessage('')
    try {
      const data = await updateProfile({ name: nameInput.trim() })
      setProfileMessage(data.message || 'Profile updated.')
      setEditingName(false)
    } catch (error) {
      setProfileMessage(error.message)
    } finally {
      setSavingName(false)
    }
  }

  const handleMarkDelivered = async (orderId) => {
    setDeliveringId(orderId)
    setOrdersError('')
    try {
      const data = await api.deliverOrder(orderId)
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? data.order : order)),
      )
    } catch (error) {
      setOrdersError(error.message)
    } finally {
      setDeliveringId('')
    }
  }

  const handleReturnSubmit = async (event) => {
    event.preventDefault()
    if (!returnTarget) return
    setSubmittingReturn(true)
    setReturnError('')
    try {
      const data = await api.returnOrderItem(returnTarget.orderId, {
        productId: returnTarget.productId,
        reason: returnReason,
        note: returnNote.trim(),
      })
      setOrders((current) =>
        current.map((order) => (order.id === returnTarget.orderId ? data.order : order)),
      )
      setReturnTarget(null)
      setReturnNote('')
      setReturnReason(RETURN_REASONS[0])
    } catch (error) {
      setReturnError(error.message)
    } finally {
      setSubmittingReturn(false)
    }
  }

  const paymentModeEntries = Object.entries(summary.paymentModes || {})

  return (
    <section className="mx-auto min-h-[65vh] max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Your account
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold tracking-[-0.02em] text-[var(--text)] sm:text-5xl">
            Profile & orders<span className="text-[var(--sale)]">.</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('shop')}
          className="text-sm font-medium text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          ← Back to shop
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[340px_1fr]">
        <aside className="space-y-6">
          <div className="card p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Account details
                </p>
                {!editingName ? (
                  <h2 className="mt-2 truncate font-display text-2xl font-bold text-[var(--text)]">
                    {user.name}
                  </h2>
                ) : (
                  <form onSubmit={saveName} className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
                    />
                    <button
                      type="submit"
                      disabled={savingName}
                      className="rounded-xl bg-[var(--btn)] px-3 py-1.5 text-xs font-semibold text-[var(--btn-text)]"
                    >
                      Save
                    </button>
                  </form>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingName((v) => !v)
                  setNameInput(user.name)
                }}
                className="text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                {editingName ? 'Cancel' : 'Edit'}
              </button>
            </div>

            {profileMessage && (
              <p className="mt-2 text-xs text-[var(--success)]">{profileMessage}</p>
            )}

            <div className="mt-4 space-y-2 text-sm text-[var(--muted)]">
              <p className="truncate">{user.email}</p>
              {user.phone && <p>{user.phone}</p>}
              {user.createdAt && (
                <p className="text-xs">Member since {formatDate(user.createdAt)}</p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-[0.12em]">
              <span
                className={`rounded-full px-2.5 py-1 ${
                  user.emailVerified
                    ? 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]'
                    : 'bg-[var(--surface-2)] text-[var(--muted)]'
                }`}
              >
                {user.emailVerified ? 'Email verified' : 'Email unverified'}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 ${
                  user.phoneVerified
                    ? 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]'
                    : 'bg-[var(--surface-2)] text-[var(--muted)]'
                }`}
              >
                {user.phoneVerified ? 'Mobile verified' : 'Mobile unverified'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('verify-otp')}
              className="mt-5 w-full rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
            >
              Manage Gmail / Mobile OTP
            </button>
          </div>

          <div className="card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Order stats
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-[var(--muted)]">Orders placed</p>
                <p className="mt-1 font-display text-2xl font-bold text-[var(--text)]">
                  {summary.totalOrders}
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-[var(--muted)]">Total spent</p>
                <p className="mt-1 font-display text-2xl font-bold text-[var(--text)]">
                  ${Number(summary.totalSpent || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--border)] pt-4">
              <p className="text-xs font-semibold text-[var(--muted)]">Payment modes used</p>
              {paymentModeEntries.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--muted)]">No payments recorded yet.</p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {paymentModeEntries.map(([mode, count]) => (
                    <div
                      key={mode}
                      className="flex items-center justify-between rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs"
                    >
                      <span className="truncate font-medium text-[var(--text)]">{mode}</span>
                      <span className="ml-2 shrink-0 rounded-full bg-[var(--surface)] px-2 py-0.5 font-semibold text-[var(--muted)]">
                        {count} {count === 1 ? 'order' : 'orders'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>

        <div className="space-y-4">
          {ordersError && (
            <div className="rounded-2xl border border-[var(--sale)]/30 bg-[color-mix(in_srgb,var(--sale)_10%,transparent)] px-4 py-3 text-sm text-[var(--sale)]">
              {ordersError}
            </div>
          )}

          {loadingOrders ? (
            <div className="card p-8 text-center text-sm text-[var(--muted)]">
              Loading your orders…
            </div>
          ) : orders.length === 0 ? (
            <div className="card p-10 text-center">
              <Icon name="bag" className="mx-auto h-12 w-12 text-[var(--accent)]" />
              <h2 className="mt-4 font-display text-2xl font-bold text-[var(--text)]">
                No orders placed yet
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Once you check out, your orders, payment modes, and return options will appear here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="btn btn-primary mt-6"
              >
                Explore the shop <Icon name="arrow" className="icon-nudge" />
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const isDelivered = order.status === 'delivered'
              return (
                <article key={order.id} className="card p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-lg font-bold text-[var(--text)]">
                          {order.id}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${
                            isDelivered
                              ? 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]'
                              : 'bg-[var(--surface-2)] text-[var(--muted)]'
                          }`}
                        >
                          {isDelivered ? 'Delivered' : 'Placed'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Placed on {formatDate(order.createdAt)} · Paid via{' '}
                        <span className="font-semibold text-[var(--text)]">
                          {order.payment?.channel || order.payment?.method}
                        </span>
                        {order.payment?.paymentId ? ` (${order.payment.paymentId})` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {!isDelivered && (
                        <button
                          type="button"
                          disabled={deliveringId === order.id}
                          onClick={() => handleMarkDelivered(order.id)}
                          className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)] disabled:opacity-50"
                        >
                          {deliveringId === order.id ? 'Updating…' : 'Mark as Delivered'}
                        </button>
                      )}
                      <p className="font-display text-xl font-bold text-[var(--text)]">
                        ${Number(order.total || 0).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {order.items?.map((item) => {
                      const returned = item.returnRequest
                      const isReturningThis =
                        returnTarget?.orderId === order.id &&
                        returnTarget?.productId === item.productId

                      return (
                        <div
                          key={`${order.id}-${item.productId}`}
                          className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-3.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              {item.image && (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="h-14 w-12 rounded-xl object-cover ring-hairline"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[var(--text)]">
                                  {item.name}
                                </p>
                                <p className="text-xs text-[var(--muted)]">
                                  Qty {item.quantity} × ${Number(item.price || 0).toFixed(2)}
                                </p>
                              </div>
                            </div>

                            <div>
                              {returned ? (
                                <div className="text-right">
                                  <span className="inline-block rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-400">
                                    Return Requested · {returned.returnId}
                                  </span>
                                  <p className="mt-1 text-[11px] text-[var(--muted)]">
                                    Reason: {returned.reason}
                                  </p>
                                </div>
                              ) : isDelivered ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReturnTarget({
                                      orderId: order.id,
                                      productId: item.productId,
                                      name: item.name,
                                    })
                                    setReturnError('')
                                  }}
                                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--sale)] hover:text-[var(--sale)]"
                                >
                                  Return item
                                </button>
                              ) : (
                                <span className="text-[11px] text-[var(--muted)]">
                                  Return available after delivery
                                </span>
                              )}
                            </div>
                          </div>

                          {isReturningThis && (
                            <form
                              onSubmit={handleReturnSubmit}
                              className="mt-3 space-y-3 border-t border-[var(--border)] pt-3"
                            >
                              {returnError && (
                                <p className="text-xs text-[var(--sale)]">{returnError}</p>
                              )}
                              <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                  <label
                                    htmlFor="return-reason"
                                    className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                                  >
                                    Reason for return
                                  </label>
                                  <select
                                    id="return-reason"
                                    value={returnReason}
                                    onChange={(e) => setReturnReason(e.target.value)}
                                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
                                  >
                                    {RETURN_REASONS.map((r) => (
                                      <option key={r} value={r}>
                                        {r}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label
                                    htmlFor="return-note"
                                    className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]"
                                  >
                                    Additional details (optional)
                                  </label>
                                  <input
                                    id="return-note"
                                    type="text"
                                    value={returnNote}
                                    onChange={(e) => setReturnNote(e.target.value)}
                                    placeholder="Describe the issue..."
                                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)] outline-none focus:border-[var(--accent)]"
                                  />
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setReturnTarget(null)}
                                  className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:text-[var(--text)]"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  disabled={submittingReturn}
                                  className="rounded-full bg-[var(--sale)] px-4 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                                >
                                  {submittingReturn ? 'Submitting…' : 'Submit return request'}
                                </button>
                              </div>
                            </form>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  {order.shipping && (
                    <p className="mt-4 text-xs text-[var(--muted)]">
                      Delivering to {order.shipping.fullName} · {order.shipping.address},{' '}
                      {order.shipping.city} {order.shipping.postalCode}
                    </p>
                  )}
                </article>
              )
            })
          )}
        </div>
      </div>
    </section>
  )
}

export default ProfilePage
