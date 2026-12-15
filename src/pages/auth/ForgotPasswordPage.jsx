import { useState } from 'react'
import { useAuth } from '../../context/useAuth.js'
import AuthShell from './AuthShell.jsx'
import { Alert, Field, SubmitButton } from './fields.jsx'
import { isEmail } from './validation.js'

function ForgotPasswordPage({ onNavigate }) {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [serverError, setServerError] = useState('')
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (!isEmail(email)) {
      setError('Enter a valid email address.')
      return
    }

    setSubmitting(true)
    setError('')
    setServerError('')
    try {
      const data = await forgotPassword({ email: email.trim() })
      setResult(data)
    } catch (requestError) {
      setServerError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const resetToken = (() => {
    if (!result?.devResetUrl) return ''
    try {
      return new URL(result.devResetUrl).hash.split('token=')[1] ?? ''
    } catch {
      return ''
    }
  })()

  return (
    <AuthShell
      eyebrow="Password help"
      title={
        <>
          Let’s get you back in<span className="text-[var(--type-accent)]">.</span>
        </>
      }
      subtitle="Enter the email on your account and we’ll send a link to reset your password."
      footer={
        <p className="text-[var(--muted)]">
          Remembered it?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Back to sign in
          </button>
        </p>
      }
    >
      {result ? (
        <div className="space-y-4">
          <Alert tone="success">{result.message}</Alert>

          {result.devResetUrl && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                Development mode
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                No email was sent. Use the link below to reset the password — it expires in 15
                minutes.
              </p>
              {resetToken && (
                <button
                  type="button"
                  onClick={() => onNavigate('reset', null, { token: resetToken })}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--btn)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-text)] transition hover:bg-[var(--btn-hover)]"
                >
                  Open reset link <span aria-hidden="true">→</span>
                </button>
              )}
              <code className="mt-3 block break-all rounded-xl bg-[var(--surface)] p-3 text-[11px] leading-5 text-[var(--muted)]">
                {result.devResetUrl}
              </code>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setResult(null)
              setEmail('')
            }}
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Alert>{serverError}</Alert>

          <Field
            id="forgot-email"
            label="Email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setError('')
              setServerError('')
            }}
            placeholder="you@example.com"
            autoComplete="email"
            error={error}
          />

          <SubmitButton loading={submitting}>
            {submitting ? 'Sending link…' : 'Send reset link'}
          </SubmitButton>
        </form>
      )}
    </AuthShell>
  )
}

export default ForgotPasswordPage
