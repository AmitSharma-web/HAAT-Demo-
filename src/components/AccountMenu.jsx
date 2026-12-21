import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { useAuth } from '../context/useAuth.js'

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function AccountMenu({ onNavigate }) {
  const { user, loading, logout, setPendingVerification } = useAuth()
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    const onPointerDown = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (loading) {
    return <span className="h-10 w-10 animate-pulse rounded-full bg-[var(--surface-2)]" aria-hidden="true" />
  }

  if (!user) {
    return (
      <button
        type="button"
        onClick={() => onNavigate('login')}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface)] sm:px-4"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
          <circle cx="12" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M5 19.5a7 7 0 0 1 14 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">Sign in</span>
      </button>
    )
  }

  const firstName = user.name.split(' ')[0]

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await logout()
      setOpen(false)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${user.name}`}
        className="flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-1 pr-2 transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface)] sm:pr-3"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--feature)] text-[11px] font-semibold text-white">
          {initials(user.name) || 'H'}
        </span>
        <span className="hidden max-w-24 truncate text-sm font-medium text-[var(--text)] sm:inline">
          {firstName}
        </span>
        <span
          aria-hidden="true"
          className={`hidden text-[10px] text-[var(--muted)] transition-transform duration-300 sm:inline ${open ? 'rotate-180' : ''}`}
        >
          ▾
        </span>
      </button>

      {open && user && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-64 overflow-hidden pop-in rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-lift"
        >
          <div className="border-b border-[var(--border)] bg-[var(--surface-2)]/60 px-5 py-4">
            <p className="truncate text-sm font-semibold text-[var(--text)]">{user.name}</p>
            <p className="mt-0.5 truncate text-xs text-[var(--muted)]">{user.email}</p>
            <div className="mt-2 flex flex-wrap gap-1.5 text-sm font-semibold">
              <span
                className={`rounded-full px-2 py-0.5 ${
                  user.emailVerified
                    ? 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]'
                    : 'bg-[var(--surface)] text-[var(--muted)]'
                }`}
              >
                {user.emailVerified ? 'Email verified' : 'Email unverified'}
              </span>
              {user.phone && (
                <span
                  className={`rounded-full px-2 py-0.5 ${
                    user.phoneVerified
                      ? 'bg-[color-mix(in_srgb,var(--success)_15%,transparent)] text-[var(--success)]'
                      : 'bg-[var(--surface)] text-[var(--muted)]'
                  }`}
                >
                  {user.phoneVerified ? 'Mobile verified' : 'Mobile unverified'}
                </span>
              )}
            </div>
          </div>
          <div className="p-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onNavigate('profile')
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--text)] transition hover:bg-[var(--surface-2)]"
            >
              <Icon name="user" className="h-[18px] w-[18px]" />
              My Profile & Orders
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                setPendingVerification(
                  user.emailVerified
                    ? { channel: 'phone', target: user.phone }
                    : { channel: 'email', target: user.email },
                )
                onNavigate('verify-otp')
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--text)] transition hover:bg-[var(--surface-2)]"
            >
              <Icon name="shield" className="h-[18px] w-[18px]" />
              {!user.emailVerified
                ? 'Verify your email'
                : user.phoneVerified
                  ? 'Change mobile number'
                  : 'Verify your mobile'}
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onNavigate('cart')
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--text)] transition hover:bg-[var(--surface-2)]"
            >
              <Icon name="bag" className="h-[18px] w-[18px]" />
              Your bag
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                onNavigate('shop')
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--text)] transition hover:bg-[var(--surface-2)]"
            >
              <Icon name="grid" className="h-[18px] w-[18px]" />
              Keep browsing
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[var(--sale)] transition hover:bg-[color-mix(in_srgb,var(--sale)_10%,transparent)] disabled:opacity-60"
            >
              <Icon name="signout" className="h-[18px] w-[18px]" />
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AccountMenu
