import { useState } from 'react'
import { useAuth } from '../../context/useAuth.js'
import AuthShell from './AuthShell.jsx'
import { Alert, Field, PasswordField, SubmitButton } from './fields.jsx'
import { isEmail } from './validation.js'

function LoginPage({ onNavigate }) {
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
    setErrors((current) => ({ ...current, [key]: '' }))
    setServerError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const next = {}
    if (!isEmail(form.email)) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    setServerError('')
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
        remember: form.remember,
      })
      onNavigate('home')
    } catch (error) {
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title={
        <>
          Good to see you<span className="text-[var(--type-accent)]">.</span>
        </>
      }
      subtitle="Sign in to keep your bag, favorites, and good finds together."
      footer={
        <p className="text-[var(--muted)]">
          New to Haat?{' '}
          <button
            type="button"
            onClick={() => onNavigate('signup')}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Create an account
          </button>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Alert>{serverError}</Alert>

        <Field
          id="login-email"
          label="Email"
          type="email"
          value={form.email}
          onChange={update('email')}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          autoComplete="current-password"
          hint={
            <button
              type="button"
              onClick={() => onNavigate('forgot')}
              className="text-[10px] font-semibold normal-case tracking-normal text-[var(--accent)] hover:underline"
            >
              Forgot password?
            </button>
          }
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--muted)]">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={(event) => setForm((current) => ({ ...current, remember: event.target.checked }))}
            className="h-4 w-4 rounded border-[var(--border)] accent-[var(--btn)]"
          />
          Keep me signed in for 30 days
        </label>

        <SubmitButton loading={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</SubmitButton>
      </form>
    </AuthShell>
  )
}

export default LoginPage
