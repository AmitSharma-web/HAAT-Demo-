import { useState } from 'react'
import { useAuth } from '../../context/useAuth.js'
import AuthShell from './AuthShell.jsx'
import {
  Alert,
  PasswordField,
  StrengthMeter,
  SubmitButton,
} from './fields.jsx'
import { validatePassword } from './validation.js'

function ResetPasswordPage({ token, onNavigate }) {
  const { resetPassword, logout } = useAuth()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setServerError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const next = {}
    const passwordError = validatePassword(form.password)
    if (passwordError) next.password = passwordError
    if (form.password !== form.confirm) next.confirm = 'Passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    setServerError('')
    try {
      await resetPassword({ token, password: form.password })
      try {
        await logout()
      } catch {
        /* the reset already invalidated every session */
      }
      setDone(true)
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!token) {
    return (
      <AuthShell
        eyebrow="Password help"
        title="This link is incomplete."
        subtitle="The reset token is missing. Request a fresh link to continue."
      >
        <div className="space-y-4">
          <Alert>This reset link is invalid or incomplete.</Alert>
          <button
            type="button"
            onClick={() => onNavigate('forgot')}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-text)] transition hover:bg-[var(--btn-hover)]"
          >
            Request a new link <span aria-hidden="true">→</span>
          </button>
        </div>
      </AuthShell>
    )
  }

  if (done) {
    return (
      <AuthShell
        eyebrow="All set"
        title={
          <>
            Password updated<span className="text-[var(--type-accent)]">.</span>
          </>
        }
        subtitle="Your new password is ready. Sign in to pick up where you left off."
      >
        <div className="space-y-4">
          <Alert tone="success">Password updated successfully.</Alert>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--btn)] px-5 py-2.5 text-sm font-semibold text-[var(--btn-text)] transition hover:bg-[var(--btn-hover)]"
          >
            Sign in <span aria-hidden="true">→</span>
          </button>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Choose a new password"
      title={
        <>
          A fresh start<span className="text-[var(--type-accent)]">.</span>
        </>
      }
      subtitle="Pick something strong — at least 8 characters with upper and lowercase letters and a number."
      footer={
        <p className="text-[var(--muted)]">
          Link expired?{' '}
          <button
            type="button"
            onClick={() => onNavigate('forgot')}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Request a new one
          </button>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Alert>{serverError}</Alert>

        <div>
          <PasswordField
            id="reset-password"
            label="New password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
          <StrengthMeter password={form.password} />
        </div>

        <PasswordField
          id="reset-confirm"
          label="Confirm new password"
          value={form.confirm}
          onChange={update('confirm')}
          error={errors.confirm}
          autoComplete="new-password"
        />

        <SubmitButton loading={submitting}>
          {submitting ? 'Updating password…' : 'Update password'}
        </SubmitButton>
      </form>
    </AuthShell>
  )
}

export default ResetPasswordPage
