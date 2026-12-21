import { useState } from 'react'

const LENGTH = 6

/**
 * Six boxes drawn over ONE real input, so paste, SMS autofill, backspace and
 * screen readers all behave natively.
 */
export default function OtpInput({ id, value, onChange, onComplete, error, readOnly }) {
  const [focused, setFocused] = useState(false)

  const handleChange = (event) => {
    const next = event.target.value.replace(/\D/g, '').slice(0, LENGTH)
    onChange(next)
    if (next.length === LENGTH && next !== value) onComplete?.(next)
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-[var(--text)]">
        6-digit code
      </label>
      <div className={`relative ${error ? 'otp-shake' : ''}`}>
        <div className="grid grid-cols-6 gap-2 sm:gap-3" aria-hidden="true">
          {Array.from({ length: LENGTH }, (_, index) => {
            const active = focused && index === Math.min(value.length, LENGTH - 1)
            return (
              <span
                key={index}
                className={`flex h-14 items-center justify-center rounded-xl border-2 font-display text-2xl font-bold text-[var(--text)] transition-colors sm:h-16 ${
                  error
                    ? 'border-[var(--sale)]'
                    : active
                      ? 'border-[var(--accent)] bg-[var(--surface)]'
                      : value[index]
                        ? 'border-[var(--accent)]/50 bg-[var(--surface-2)]'
                        : 'border-[var(--border)] bg-[var(--bg)]'
                }`}
              >
                {value[index] && <span className="cart-count-pop">{value[index]}</span>}
                {active && !value[index] && <span className="h-6 w-0.5 animate-caret bg-[var(--accent)]" />}
              </span>
            )
          })}
        </div>
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          readOnly={readOnly}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[var(--sale)]">
          {error}
        </p>
      )}
    </div>
  )
}
