import { useState } from 'react'
import { passwordStrength } from './validation.js'

const inputBase =
  'w-full rounded-2xl border bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)]/60 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10 disabled:cursor-not-allowed disabled:opacity-60'

export function Field({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  hint,
  required = true,
  inputMode,
  disabled,
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
        <span>{label}</span>
        {hint}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        inputMode={inputMode}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputBase} ${error ? 'border-[var(--sale)]' : 'border-[var(--border)]'}`}
      />
      {error && (
        <span id={`${id}-error`} className="mt-1.5 block text-xs text-[var(--sale)]">
          {error}
        </span>
      )}
    </label>
  )
}

export function PasswordField({
  label,
  id,
  value,
  onChange,
  error,
  hint,
  autoComplete = 'current-password',
  placeholder = '••••••••',
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-baseline justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]"
      >
        <span>{label}</span>
        {hint}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputBase} pr-12 ${error ? 'border-[var(--sale)]' : 'border-[var(--border)]'}`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {error && (
        <span id={`${id}-error`} className="mt-1.5 block text-xs text-[var(--sale)]">
          {error}
        </span>
      )}
    </div>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
      <path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3.2 3.9M6.4 7.8A16.7 16.7 0 0 0 2.5 12S6 18 12 18a9.5 9.5 0 0 0 3.6-.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.9 10.1a3 3 0 0 0 4.2 4.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function Alert({ tone = 'error', children }) {
  if (!children) return null
  const styles =
    tone === 'success'
      ? 'border-[color-mix(in_srgb,var(--success)_40%,transparent)] bg-[color-mix(in_srgb,var(--success)_10%,transparent)] text-[var(--success)]'
      : 'border-[color-mix(in_srgb,var(--sale)_40%,transparent)] bg-[color-mix(in_srgb,var(--sale)_10%,transparent)] text-[var(--sale)]'

  return (
    <div role="alert" className={`rounded-2xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  )
}

export function SubmitButton({ loading, children, className = '' }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--btn)] px-6 py-3.5 text-sm font-semibold text-[var(--btn-text)] shadow-soft transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--btn-hover)] hover:shadow-lift active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
      )}
      {children}
    </button>
  )
}

export function StrengthMeter({ password }) {
  if (!password) return null
  const { score, label, color } = passwordStrength(password)

  return (
    <div className="mt-2">
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${index <= Math.max(1, score) ? color : 'bg-[var(--border)]'}`}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px] text-[var(--muted)]">
        Password strength: <span className="font-medium text-[var(--text)]">{label}</span>
      </p>
    </div>
  )
}
