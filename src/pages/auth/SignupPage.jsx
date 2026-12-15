import { useState } from 'react'
import { useAuth } from '../../context/useAuth.js'
import AuthShell from './AuthShell.jsx'
import {
  Alert,
  Field,
  PasswordField,
  StrengthMeter,
  SubmitButton,
} from './fields.jsx'
import { isEmail, validatePassword } from './validation.js'

function SignupPage({ onNavigate }) {
  const { signup } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    agree: false,
  })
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

    if (form.name.trim().length < 2) next.name = 'Please enter your name.'
    if (!isEmail(form.email)) next.email = 'Enter a valid email address.'
    const passwordError = validatePassword(form.password)
    if (passwordError) next.password = passwordError
    if (form.password !== form.confirm) next.confirm = 'Passwords do not match.'
    if (!form.agree) next.agree = 'Please accept the terms to continue.'

    setErrors(next)
    if (Object.keys(next).length) return

    setSubmitting(true)
    setServerError('')
    try {
      await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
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
      eyebrow="Join the good things"
      title={
        <>
          Make yourself at home<span className="text-[var(--type-accent)]">.</span>
        </>
      }
      subtitle="Create an account for faster checkout, saved favorites, and a bag that waits for you."
      footer={
        <p className="text-[var(--muted)]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[var(--accent)] hover:underline"
          >
            Sign in
          </button>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Alert>{serverError}</Alert>

        <Field
          id="signup-name"
          label="Full name"
          value={form.name}
          onChange={update('name')}
          placeholder="Aarav Sharma"
          autoComplete="name"
          error={errors.name}
        />

        <Field
          id="signup-email"
          label="Email"
          type="email"
          value={form.email}
          onChange={update('email')}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
        />

        <div>
          <PasswordField
            id="signup-password"
            label="Password"
            value={form.password}
            onChange={update('password')}
            error={errors.password}
            autoComplete="new-password"
            placeholder="At least 8 characters"
          />
          <StrengthMeter password={form.password} />
        </div>

        <PasswordField
          id="signup-confirm"
          label="Confirm password"
          value={form.confirm}
          onChange={update('confirm')}
          error={errors.confirm}
          autoComplete="new-password"
        />

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-[var(--muted)]">
          <input
            type="checkbox"
            checked={form.agree}
            onChange={(event) => {
              setForm((current) => ({ ...current, agree: event.target.checked }))
              setErrors((current) => ({ ...current, agree: '' }))
            }}
            className="mt-0.5 h-4 w-4 rounded border-[var(--border)] accent-[var(--btn)]"
          />
          <span>
            I agree to the <span className="font-medium text-[var(--text)]">Terms of Service</span> and{' '}
            <span className="font-medium text-[var(--text)]">Privacy Policy</span>.
          </span>
        </label>
        {errors.agree && <p className="text-xs text-[var(--sale)]">{errors.agree}</p>}

        <SubmitButton loading={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </SubmitButton>
      </form>
    </AuthShell>
  )
}

export default SignupPage
