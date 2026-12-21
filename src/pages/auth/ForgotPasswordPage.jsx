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

  return (
    <AuthShell
      title="Let’s get you back in."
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
