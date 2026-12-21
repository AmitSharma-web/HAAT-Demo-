import { useEffect } from 'react'

function AuthPromptModal({ open, onClose, onSignIn, onSignUp }) {
  useEffect(() => {
    if (!open) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-prompt-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-lift sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
              Account required
            </p>
            <h2
              id="auth-prompt-title"
              className="mt-2 font-display text-2xl font-bold text-[var(--text)]"
            >
              Sign in to add to your bag
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-sm text-[var(--muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
          >
            ✕
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Please sign in or create an account so we can save your bag and let you check out securely.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onSignIn}
            className="btn btn-primary flex-1 py-3"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={onSignUp}
            className="flex-1 rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)]/60 hover:bg-[var(--surface)]"
          >
            Create account
          </button>
        </div>
      </div>
    </div>
  )
}

export default AuthPromptModal
